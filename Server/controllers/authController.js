import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "8h",
  });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  username: u.username,
  email: u.email,
  role: u.role,
});

// POST /api/auth/login
export const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const user = await User.findOne({ username: username.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  if (user.role !== "main") {
    return res.status(403).json({ message: "Access denied. Only main admin accounts are allowed" });
  }

  return res.json({ status: "success", token: signToken(user), user: publicUser(user) });
};

// GET /api/auth/me
export const me = (req, res) => res.json({ user: publicUser(req.user) });
