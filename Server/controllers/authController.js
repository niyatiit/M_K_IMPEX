import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import LoginRequest from "../models/LoginRequest.js";
import { sendApprovalEmail } from "../utils/sendEmail.js";

const APPROVAL_MINUTES = 10;

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "8h",
  });

const publicUser = (u) => ({ id: u._id, name: u.name, username : u.username, email: u.email, role: u.role });

const page = (title, msg) => `
  <div style="font-family:Arial,sans-serif;max-width:420px;margin:60px auto;text-align:center">
    <h2>${title}</h2><p>${msg}</p>
  </div>`;

// POST /api/auth/login
export const login = async (req, res) => {
  const { username , password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const user = await User.findOne({ username: username.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  // Main admin: direct login
  if (user.role === "main") {
    return res.json({ status: "success", token: signToken(user), user: publicUser(user) });
  }

  // Sub admin: darek var navo approval request
  const actionKey = crypto.randomBytes(24).toString("hex");
  const pollKey = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + APPROVAL_MINUTES * 60 * 1000);

  const request = await LoginRequest.create({ user: user._id, actionKey, pollKey, expiresAt });

  const mains = await User.find({ role: "main" });
  const link = `${process.env.SERVER_URL}/api/auth/approval/${request._id}?key=${actionKey}`;

  try {
    const recipients = [...new Set(mains.map((m) => m.email))];
    await sendApprovalEmail(recipients, user, link);
  } catch (err) {
    console.error("Email error:", err.message);
    await LoginRequest.findByIdAndDelete(request._id);
    return res.status(500).json({ message: "Could not send approval email" });
  }

  res.json({ status: "pending", requestId: request._id, pollKey, expiresAt });
};

// GET /api/auth/request-status/:id?pollKey=...   (Niyati ni screen ahiya poll kare)
export const requestStatus = async (req, res) => {
  const { id } = req.params;
  const { pollKey } = req.query;
  if (!mongoose.isValidObjectId(id) || !pollKey) {
    return res.status(400).json({ message: "Invalid request" });
  }

  // Approved hoy to token ek j var apo (atomic)
  const approved = await LoginRequest.findOneAndUpdate(
    { _id: id, pollKey, status: "approved", consumed: false },
    { consumed: true },
    { returnDocument: "after" }
  ).populate("user");

  if (approved) {
    return res.json({
      status: "approved",
      token: signToken(approved.user),
      user: publicUser(approved.user),
    });
  }

  const request = await LoginRequest.findOne({ _id: id, pollKey });
  if (!request) return res.status(404).json({ message: "Request not found" });

  if (request.status === "pending" && request.expiresAt < new Date()) {
    request.status = "expired";
    await request.save();
  }
  res.json({ status: request.status });
};

// GET /api/auth/approval/:id?key=...   (email link: Approve / Reject page)
export const approvalPage = async (req, res) => {
  const { id } = req.params;
  const { key } = req.query;
  if (!mongoose.isValidObjectId(id)) return res.status(400).send(page("Invalid link", ""));

  const request = await LoginRequest.findOne({ _id: id, actionKey: key }).populate("user");
  if (!request) return res.status(404).send(page("Invalid link", "This link is not valid."));

  if (request.status !== "pending") {
    return res.send(page("Already decided", `This request was already ${request.status}.`));
  }
  if (request.expiresAt < new Date()) {
    return res.send(page("Expired", "This request has expired."));
  }

  const base = `/api/auth/approval/${id}`;
  const btn = (color) =>
    `padding:12px 28px;border:0;border-radius:6px;color:#fff;font-size:16px;cursor:pointer;background:${color}`;

  res.send(`
    <div style="font-family:Arial,sans-serif;max-width:420px;margin:60px auto;text-align:center">
      <h2>Login approval</h2>
      <p><b>${request.user.name}</b> (${request.user.email}) wants to log in.</p>
      <div style="display:flex;gap:12px;justify-content:center">
        <form method="POST" action="${base}/approved?key=${key}">
          <button style="${btn("#188038")}">Approve</button>
        </form>
        <form method="POST" action="${base}/rejected?key=${key}">
          <button style="${btn("#d93025")}">Reject</button>
        </form>
      </div>
    </div>`);
};

// POST /api/auth/approval/:id/:decision?key=...
export const decide = async (req, res) => {
  const { id, decision } = req.params;
  const { key } = req.query;

  if (!mongoose.isValidObjectId(id) || !["approved", "rejected"].includes(decision)) {
    return res.status(400).send(page("Invalid request", ""));
  }

  // Je pehla click kare e j final (atomic)
  const updated = await LoginRequest.findOneAndUpdate(
    { _id: id, actionKey: key, status: "pending", expiresAt: { $gt: new Date() } },
    { status: decision },
    { returnDocument: "after" }
  );

  if (!updated) {
    return res.send(page("Not possible", "Already decided, expired, or invalid link."));
  }
  res.send(page(decision === "approved" ? "Approved ✔" : "Rejected ✖", "You can close this tab."));
};

// GET /api/auth/me
export const me = (req, res) => res.json({ user: publicUser(req.user) });