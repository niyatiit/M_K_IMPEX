import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { generateUpiQr } from "./upi.js";
import { UPI_ID } from "../config/cableTies.js";
import { COMPANY, BANK, RED_NOTE, DECLARATION } from "../config/company.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.join(__dirname, "..", "assets", "logo.png");

// ---------- helpers ----------
const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n) || 0);

const qtyFmt = (n) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(Number(n) || 0);

const dmy = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }) : "";

// ---------- layout constants (A4 = 595.28 x 841.89) ----------
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 30; // margin
const W = PAGE_W - M * 2; // 535
const X2 = M + W;
const BOTTOM = PAGE_H - 30;
const BLUE = "#8DB4E2";
const RED = "#E00000";

// column widths: Sr, Description, HSN, Qty, Rate, Per, Amount
const COLS = [36, 199, 65, 55, 55, 45, 80];
const COL_X = COLS.reduce((acc, w, i) => [...acc, acc[i] + w], [M]); // 8 edges
const FOOTER_H = 66 + 110 + 40;

export const buildInvoicePdf = async (invoice, stream) => {
  const qrDataUrl = await generateUpiQr(invoice.totalAmount);
  const qrBuffer = Buffer.from(qrDataUrl.split(",")[1], "base64");

  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    info: { Title: "Proforma Invoice", Author: COMPANY.name },
  });
  doc.pipe(stream);
  doc.lineWidth(0.8).strokeColor("#000");

  const watermark = () => {
    if (!fs.existsSync(LOGO_PATH)) return;
    doc.save();
    doc.opacity(0.09);
    const w = 380;
    doc.image(LOGO_PATH, (PAGE_W - w) / 2, 300, { width: w });
    doc.restore();
  };
  doc.on("pageAdded", watermark);
  watermark();

  const text = (str, x, y, w, opts = {}) => {
    doc
      .font(opts.bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(opts.size || 9)
      .fillColor(opts.color || "#000")
      .text(String(str ?? ""), x, y, {
        width: w,
        align: opts.align || "left",
        lineBreak: opts.wrap || false,
        ellipsis: opts.wrap ? undefined : true,
        height: opts.height,
      });
  };

  // box with centered single-line text (optionally blue header)
  const box = (str, x, y, w, h, o = {}) => {
    if (o.fill) doc.rect(x, y, w, h).fillAndStroke(o.fill, "#000");
    else doc.rect(x, y, w, h).stroke();
    const size = o.size || 9;
    const pad = o.pad ?? 6;
    text(str, x + pad, y + (h - size) / 2 + 0.5, w - pad * 2, {
      bold: o.bold,
      size,
      align: o.align || "center",
      color: o.color,
    });
  };

  let y = M;

  // ---------- Title ----------
  box("PERFOMA INVOICE", M, y, W, 20, { bold: true, size: 12 });
  y += 20;

  // ---------- Company (left) + Date / terms (right) ----------
  const leftW = 290;
  const rightX = M + leftW;
  const rightW = W - leftW;
  const headH = 110;

  doc.rect(M, y, leftW, headH).stroke();
  let ly = y + 6;
  text(COMPANY.name, M + 6, ly, leftW - 12, { bold: true, size: 10 });
  ly += 14;
  for (const line of COMPANY.addressLines) {
    text(line, M + 6, ly, leftW - 12, { size: 8.5 });
    ly += 12;
  }
  text(`GSTIN/UIN: ${COMPANY.gstin}`, M + 6, ly, leftW - 12, { size: 8.5 });
  ly += 12;
  text(`STATE NAME : ${COMPANY.state} , CODE : ${COMPANY.stateCode}`, M + 6, ly, leftW - 12, { size: 8.5 });
  ly += 12;
  text(`E-MAIL: ${COMPANY.email}`, M + 6, ly, leftW - 12, { size: 8.5 });

  let ry = y;
  box("Date", rightX, ry, rightW, 16, { fill: BLUE, bold: true });
  ry += 16;
  box(dmy(invoice.date), rightX, ry, rightW, 18);
  ry += 18;
  box("Mode/ Terms of Payment", rightX, ry, rightW, 16, { fill: BLUE, bold: true });
  ry += 16;
  box(invoice.paymentTerms || "", rightX, ry, rightW, 22);
  ry += 22;
  const half = rightW / 2;
  box("Terms of Delivery", rightX, ry, half, 16, { fill: BLUE, bold: true });
  box("Destination", rightX + half, ry, half, 16, { fill: BLUE, bold: true });
  ry += 16;
  box(invoice.deliveryTerms || "", rightX, ry, half, 22, { size: 8.5 });
  box(invoice.destination || "", rightX + half, ry, half, 22, { size: 8.5 });
  y += headH;

  // ---------- Buyer ----------
  const b = invoice.buyer;
  box("Buyer (Bill To)", M, y, W, 16, { fill: BLUE, bold: true, align: "left" });
  y += 16;
  doc.font("Helvetica").fontSize(8.5);
  const addrH = doc.heightOfString(b.address || "", { width: W - 12 });
  const buyerH = 6 + 12 + addrH + 4 + 36 + 6;
  doc.rect(M, y, W, buyerH).stroke();
  let by = y + 6;
  text(b.name, M + 6, by, W - 12, { bold: true, size: 9 });
  by += 12;
  text(b.address, M + 6, by, W - 12, { size: 8.5, wrap: true });
  by += addrH + 4;
  text(`GSTIN/UIN: ${b.gstin || ""}`, M + 6, by, W - 12, { size: 8.5, bold: true });
  by += 12;
  text(`STATE NAME : ${b.state || ""}`, M + 6, by, W - 12, { size: 8.5, bold: true });
  by += 12;
  text(`MOBILE NUM: ${b.mobile || ""}`, M + 6, by, W - 12, { size: 8.5, bold: true });
  y += buyerH;

  // ---------- Items table ----------
  const drawTableHeader = () => {
    const labels = ["SR. NO.", "Description of Goods", "HSN/SAC", "Quantity", "Rate", "Per", "Amount"];
    labels.forEach((l, i) =>
      box(l, COL_X[i], y, COLS[i], 20, { fill: BLUE, bold: true, size: i === 0 ? 7 : 9, pad: i === 0 ? 1 : 6 })
    );
    y += 20;
  };
  const closeBody = (top, bottom) => {
    doc.rect(M, top, W, bottom - top).stroke();
    for (let i = 1; i < COLS.length; i++) {
      doc.moveTo(COL_X[i], top).lineTo(COL_X[i], bottom).stroke();
    }
  };

  drawTableHeader();
  let bodyTop = y;
  let rowY = y + 8;

  invoice.items.forEach((it, idx) => {
    doc.font("Helvetica").fontSize(8.5);
    const noteH = it.note
      ? doc.heightOfString(it.note, { width: COLS[1] - 12 })
      : 0;
    const rowH = 14 + noteH + 16;

    if (rowY + rowH > BOTTOM - 50) {
      closeBody(bodyTop, rowY);
      doc.addPage();
      y = M;
      drawTableHeader();
      bodyTop = y;
      rowY = y + 8;
    }

    text(idx + 1, COL_X[0], rowY, COLS[0], { align: "center" });
    text(`CABLE TIE ${it.description}`, COL_X[1] + 6, rowY, COLS[1] - 12, { bold: true });
    if (it.note) text(it.note, COL_X[1] + 6, rowY + 13, COLS[1] - 12, { size: 8.5, wrap: true });
    text(it.hsn, COL_X[2], rowY, COLS[2], { align: "center" });
    text(qtyFmt(it.quantity), COL_X[3], rowY, COLS[3], { align: "center" });
    text(inr(it.rate), COL_X[4], rowY, COLS[4], { align: "center" });
    text(it.per, COL_X[5], rowY, COLS[5], { align: "center" });
    text(inr(it.amount), COL_X[6], rowY, COLS[6] - 8, { align: "right" });
    rowY += rowH;
  });

  // P.O. lines (fixed P.O. No + admin ni P.O. Date)
  text(`YOUR P.O. NO. :  ${invoice.poNo}`, COL_X[1] + 6, rowY + 4, COLS[1] + 100, { size: 9 });
  if (invoice.poDate) {
    text(`P.O. DATE :  ${dmy(invoice.poDate)}`, COL_X[1] + 6, rowY + 17, COLS[1] + 100, { size: 9 });
  }
  rowY += 36;

  // body ni minimum height (pehla page par)
  const bodyBottom = Math.max(rowY, bodyTop + 150);
  closeBody(bodyTop, bodyBottom);
  y = bodyBottom;

  // footer ne jagya na hoy to navu page
  if (y + FOOTER_H > BOTTOM) {
    doc.addPage();
    y = M;
  }

  // ---------- Note + totals ----------
  const noteW = COL_X[4] - M; // Rate column sudhi
  const lblX = COL_X[4];
  const lblW = COL_X[6] - COL_X[4];
  const valX = COL_X[6];
  const valW = COLS[6];

  doc.rect(M, y, noteW, 44).stroke();
  doc.font("Helvetica").fontSize(7.6).fillColor(RED).text(RED_NOTE, M + 5, y + 4, {
    width: noteW - 10,
    align: "center",
  });
  box("Sub Total", lblX, y, lblW, 22, { bold: true, align: "left" });
  box(inr(invoice.subTotal), valX, y, valW, 22, { align: "right" });
  box(`GST @${invoice.gstRate}%`, lblX, y + 22, lblW, 22, { bold: true, align: "left" });
  box(inr(invoice.gstAmount), valX, y + 22, valW, 22, { align: "right" });
  y += 44;

  box("Total", M, y, COL_X[3] - M, 22, { bold: true });
  box(qtyFmt(invoice.totalQuantity), COL_X[3], y, COLS[3], 22, { bold: true });
  box("Total Amount", lblX, y, lblW, 22, { fill: BLUE, bold: true, align: "left" });
  box(inr(invoice.totalAmount), valX, y, valW, 22, { fill: BLUE, bold: true, align: "right" });
  y += 22;

  // ---------- Bank details + QR ----------
  const bankW = COL_X[3] - M; // 300
  doc.rect(M, y, bankW, 110).stroke();
  let ky = y + 8;
  text("Company Bank Details", M + 6, ky, bankW - 12, { bold: true, size: 9 });
  ky += 16;
  [
    `Bank Name : ${BANK.name}`,
    `A/c No.: ${BANK.account}`,
    `Branch : ${BANK.branch}`,
    `IFSC Code : ${BANK.ifsc}`,
    `SWIFT CODE:- ${BANK.swift}`,
  ].forEach((l) => {
    text(l, M + 6, ky, bankW - 12, { size: 8.5 });
    ky += 14;
  });

  const qrX = M + bankW;
  const qrW = W - bankW;
  doc.rect(qrX, y, qrW, 110).stroke();
  text("SCAN & PAY", qrX, y + 4, qrW, { bold: true, size: 8, align: "center" });
  text("E. & O.E", qrX, y + 4, qrW - 6, { size: 7, align: "right" });
  doc.image(qrBuffer, qrX + (qrW - 78) / 2, y + 16, { width: 78, height: 78 });
  text(`UPI ID : ${UPI_ID}`, qrX, y + 97, qrW, { size: 7.5, align: "center" });
  y += 110;

  // ---------- Declaration ----------
  doc.rect(M, y, W, 40).stroke();
  text("Declaration:", M + 6, y + 5, W - 12, { size: 8.5 });
  doc.font("Helvetica").fontSize(7.5).fillColor("#000").text(DECLARATION, M + 6, y + 18, {
    width: W - 12,
  });

  doc.end();
};