import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Buyer from "../models/Buyer.js";
import Counter from "../models/Counter.js";
import { calculateTotals, applyRoundOff } from "../utils/calculate.js";
import { CABLE_TIE_SIZES, UPI_ID } from "../config/cableTies.js";
import { isValidGstin, todayIST } from "../utils/validators.js";
import { generateUpiQr } from "../utils/upi.js";
import { buildInvoicePdf } from "../utils/pdf.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Validate + data taiyar kare. Error hoy to string return kare.
// existingDate: edit vakhte juni invoice ni date (date na badlo to chale)
const prepare = (body, existingDate = null) => {
  const {
    piNo,
    date,
    dispatchDate,
    paymentTerms,
    deliveryTerms,
    destination,
    buyer,
    poNo, poDate,
    items,
  } = body;

  const cleanPiNoRaw = String(piNo || "").trim().toUpperCase();
  const cleanPiNo = cleanPiNoRaw === "-" ? "" : cleanPiNoRaw;
  if (cleanPiNo && !/^[A-Z0-9]{1,15}$/.test(cleanPiNo)) {
    return { error: "P I NO must be alphanumeric and up to 15 characters" };
  }

  if (!date || isNaN(new Date(date))) return { error: "Valid date is required" };

  // P.I Date: aaj ni ke bhavishya ni date j chalse, gai kal ke tena pehla ni nahi
  const dateStr = String(date).slice(0, 10);
  const unchangedOnEdit =
    existingDate && dateStr === existingDate.toISOString().slice(0, 10);
  if (!unchangedOnEdit && dateStr < todayIST()) {
    return { error: "Date cannot be in the past. Select today or a future date" };
  }

  // Dispatch Date, P.O. No. ane P.O. Date par koi rule nathi (khali chale)
  if (dispatchDate && isNaN(new Date(dispatchDate))) {
    return { error: "Invalid dispatch date" };
  }
  if (poDate && isNaN(new Date(poDate))) return { error: "Invalid P.O. date" };

  if (!buyer?.name?.trim() || !buyer?.address?.trim()) {
    return { error: "Buyer name and address are required" };
  }

  // GSTIN compulsory: exactly 15 character ane sacho format
  const gstin = (buyer.gstin || "").trim().toUpperCase();
  if (!gstin) return { error: "Buyer GSTIN is required" };
  if (gstin.length !== 15) return { error: "GSTIN must be exactly 15 characters" };
  if (!isValidGstin(gstin)) return { error: "GSTIN format is invalid" };

  if (!Array.isArray(items) || items.length === 0) {
    return { error: "At least one item is required" };
  }

  for (const [idx, it] of items.entries()) {
    const n = idx + 1;
    if (!CABLE_TIE_SIZES.includes(it.description))
      return { error: `Item ${n}: invalid cable tie size` };
    if (!(Number(it.quantity) > 0))
      return { error: `Item ${n}: quantity must be greater than 0` };
    if (it.bagCtn !== undefined && it.bagCtn !== "" && it.bagCtn !== null) {
      if (Number.isNaN(Number(it.bagCtn)) || Number(it.bagCtn) < 0) {
        return { error: `Item ${n}: BAG/CTN must be 0 or greater` };
      }
    }
    if (!(Number(it.rate) >= 0) || it.rate === "" || it.rate == null) {
      return { error: `Item ${n}: rate is required` };
    }
    if (!["PKT", "KG"].includes(it.per))
      return { error: `Item ${n}: per must be PKT or KG` };
  }

  return {
    data: {
      piNo: cleanPiNo,
      date: new Date(date),
      dispatchDate: dispatchDate ? new Date(dispatchDate) : null,
      paymentTerms,
      deliveryTerms,
      destination,
      poDate: poDate ? new Date(poDate) : null,
      poNo: (poNo || "").trim(), // optional, entered by admin
      buyerInput: {
        name: buyer.name.trim(),
        address: buyer.address.trim(),
        gstin,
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
    { upsert: true, returnDocument: "after" }
  );
  return c.seq;
};

const badId = (id) => !mongoose.isValidObjectId(id);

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
  const filter = q ? { "buyer.name": new RegExp(escapeRegex(q), "i") } : {};

  const invoices = await Invoice.find(filter)
    .select("invoiceNo date dispatchDate buyer.name totalAmount paymentStatus createdAt")
    .sort({ createdAt: -1 });

  res.json({ invoices });
};

// GET /api/invoices/:id
export const getInvoice = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ invoice });
};

// PUT /api/invoices/:id
export const updateInvoice = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });

  const existing = await Invoice.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Invoice not found" });

  const { data, error } = prepare(req.body, existing.date);
  if (error) return res.status(400).json({ message: error });

  const { buyerInput, ...rest } = data;
  const buyer = await saveBuyer(buyerInput);

  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { ...rest, buyerRef: buyer._id, buyer: buyerInput },
    { returnDocument: "after" }
  );
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ invoice });
};

// DELETE /api/invoices/:id
export const deleteInvoice = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });
  const invoice = await Invoice.findByIdAndDelete(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ message: "Invoice deleted" });
};

// PATCH /api/invoices/:id/payment-status   body: { "status": "paid" | "unpaid" }
export const setPaymentStatus = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });

  const { status } = req.body;
  if (!["paid", "unpaid"].includes(status)) {
    return res.status(400).json({ message: "Status must be paid or unpaid" });
  }

  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { paymentStatus: status, paidAt: status === "paid" ? new Date() : null },
    { returnDocument: "after" }
  );
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });
  res.json({ invoice });
};

// GET /api/invoices/:id/qr
export const getInvoiceQr = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });

  // juna invoices mate pan round off vali amount j
  const { totalAmount } = applyRoundOff(invoice.subTotal, invoice.gstAmount);
  const qr = await generateUpiQr(totalAmount);
  res.json({ upiId: UPI_ID, amount: totalAmount, qr });
};

// GET /api/invoices/:id/pdf
export const downloadInvoicePdf = async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ message: "Invalid invoice id" });
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ message: "Invoice not found" });

  const safeName =
    invoice.buyer.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40) ||
    "invoice";
  const day = invoice.date.toISOString().slice(0, 10);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="Proforma-${safeName}-${day}.pdf"`);
  await buildInvoicePdf(invoice, res);
};