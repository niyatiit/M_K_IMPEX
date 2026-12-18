import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Buyer from "../models/Buyer.js";
import Counter from "../models/Counter.js";
import { calculateTotals } from "../utils/calculate.js";
import { CABLE_TIE_SIZES, PO_NO } from "../config/cableTies.js";
import { isValidGstin, todayIST } from "../utils/validators.js";

// Validate + data taiyar kare. Error hoy to string return kare.
// existingDate: edit vakhte juni invoice ni date (date na badlo to chale)
const prepare = (body, existingDate = null) => {
  const {
    date,
    paymentTerms,
    deliveryTerms,
    destination,
    buyer,
    poDate,
    items,
  } = body;

  if (!date || isNaN(new Date(date)))
    return { error: "Valid date is required" };

  // Aaj ni ke bhavishya ni date j chalse, gai kal ke tena pehla ni nahi
  const dateStr = String(date).slice(0, 10);
  const unchangedOnEdit =
    existingDate && dateStr === existingDate.toISOString().slice(0, 10);
  if (!unchangedOnEdit && dateStr < todayIST()) {
    return {
      error: "Date cannot be in the past. Select today or a future date",
    };
  }

  if (poDate && isNaN(new Date(poDate))) return { error: "Invalid P.O. date" };
  if (!buyer?.name?.trim() || !buyer?.address?.trim()) {
    return { error: "Buyer name and address are required" };
  }

  // GSTIN: khali hoy to chale, pan lakhyu hoy to exactly 15 character ane sacho format
  const gstin = (buyer.gstin || "").trim().toUpperCase();
  if (gstin && gstin.length !== 15) {
    return { error: "GSTIN must be exactly 15 characters" };
  }
  if (gstin && !isValidGstin(gstin)) {
    return { error: "GSTIN format is invalid" };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { error: "At least one item is required" };
  }

  for (const [idx, it] of items.entries()) {
    const n = idx + 1;
    if (!CABLE_TIE_SIZES.includes(it.description))
      return { error: `Item ${n}: invalid cable tie size` };
    if (!(Number(it.quantity) > 0))
      return { error: `Item ${n}: quantity must be greater than 0` };
    if (!(Number(it.rate) >= 0) || it.rate === "" || it.rate == null) {
      return { error: `Item ${n}: rate is required` };
    }
    if (!["PKT", "KG"].includes(it.per))
      return { error: `Item ${n}: per must be PKT or KG` };
  }

  return {
    data: {
      date: new Date(date),
      paymentTerms,
      deliveryTerms,
      destination,
      poDate: poDate ? new Date(poDate) : undefined,
      poNo: PO_NO, // fixed
      buyerInput: {
        name: buyer.name.trim(),
        address: buyer.address.trim(),
        gstin, // upar validate kareli
        state: (buyer.state || "").trim(),
        mobile: (buyer.mobile || "").trim(),
      },
      ...calculateTotals(items),
    },
  };
};

// Buyer ek var save thay, pachi same name+address hoy to update thay
const saveBuyer = (b) =>
  Buyer.findOneAndUpdate({ name: b.name, address: b.address }, b, {
    upsert: true,
    returnDocument: "after",
    collation: { locale: "en", strength: 2 },
  });

const nextInvoiceNo = async () => {
  const c = await Counter.findOneAndUpdate(
    { _id: "invoice" },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return c.seq;
};

// POST /api/invoices
export const createInvoice = async (req, res) => {
  const { data, error } = prepare(req.body);
  if (error) return res.status(400).json({ message: error });

  const { buyerInput, ...rest } = data;
  const buyer = await saveBuyer(buyerInput);

  const invoice = await Invoice.create({
    ...rest,
    invoiceNo: await nextInvoiceNo(),
    buyerRef: buyer._id,
    buyer: buyerInput,
    createdBy: req.user._id,
  });

  res.status(201).json({ invoice });
};

// GET /api/invoices?q=sf
export const listInvoices = async (req, res) => {
  const q = (req.query.q || "").trim();
  const filter = q
    ? {
        "buyer.name": new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
      }
    : {};

  const invoices = await Invoice.find(filter)
    .select("invoiceNo date buyer.name totalAmount createdAt")
    .sort({ createdAt: -1 });

  res.json({ invoices });
};

// GET /api/invoices/:id
export const getInvoice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid invoice id" });
  }
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ invoice });
};

// PUT /api/invoices/:id
export const updateInvoice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid invoice id" });
  }
  const existing = await Invoice.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Invoice not found" });

  const { data, error } = prepare(req.body, existing.date);
  if (error) return res.status(400).json({ message: error });

  const { buyerInput, ...rest } = data;
  const buyer = await saveBuyer(buyerInput);

  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { ...rest, buyerRef: buyer._id, buyer: buyerInput },
    { returnDocument: "after" },
  );
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ invoice });
};

// DELETE /api/invoices/:id
export const deleteInvoice = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid invoice id" });
  }
  const invoice = await Invoice.findByIdAndDelete(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ message: "Invoice deleted" });
};
