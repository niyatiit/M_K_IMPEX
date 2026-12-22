import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { generateUpiQr } from "./upi.js";
import { UPI_ID } from "../config/cableTies.js";
import { applyRoundOff } from "./calculate.js";
import {
  COMPANY,
  BANK,
  RED_NOTE,
  DECLARATION,
  DEVELOPER,
  WEBSITE,
  CONTACTS,
  WEBSITE_LABEL,
  IEC_NO,
  FULL_ADDRESS,
} from "../config/company.js";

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

// Indian number system ma amount shabdo ma
const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
  "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const below100 = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`);
const below1000 = (n) =>
  n >= 100
    ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " + below100(n % 100) : ""}`
    : below100(n);
const toWords = (n) => {
  if (n === 0) return "Zero";
  const parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(`${below1000(crore)} Crore`);
  if (lakh) parts.push(`${below100(lakh)} Lakh`);
  if (thousand) parts.push(`${below100(thousand)} Thousand`);
  if (rest) parts.push(below1000(rest));
  return parts.join(" ");
};
const amountInWords = (rupees) => `${toWords(rupees)} Rupees Only`;

// ---------- theme ----------
const C = {
  navy: "#12306B",
  blue: "#1E73D8",
  sky: "#BBD7F7",
  light: "#F1F6FD",
  zebra: "#F7FAFE",
  line: "#E1E8F2",
  text: "#1F2937",
  muted: "#6B7280",
  red: "#B42318",
  redBg: "#FEF3F2",
};

// ---------- layout (A4 = 595.28 x 841.89) ----------
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 36;
const W = 523;
const RIGHT = M + W;
const BOTTOM = PAGE_H - 20;
const DEV_H = 68;
const CARD_TOP = PAGE_H - 17 - DEV_H;

// columns: #, Description, HSN/SAC, BAG/CTN, Qty, Rate, Per, Amount
const COLS = [24, 175, 56, 56, 48, 56, 36, 72];
const COL_X = COLS.reduce((acc, w, i) => [...acc, acc[i] + w], [M]);
const FOOTER_H = 292;

export const buildInvoicePdf = async (invoice, stream) => {
  // Round off: paise 50 ke tena karta vadhu hoy to +1 rupiyo, nahi to paise kadhi nakho
  const { roundOff, totalAmount: payable } = applyRoundOff(invoice.subTotal, invoice.gstAmount);

  const qrDataUrl = await generateUpiQr(payable);
  const qrBuffer = Buffer.from(qrDataUrl.split(",")[1], "base64");

  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    bufferPages: true,
    info: { Title: `${COMPANY.shortName} Invoice`, Author: COMPANY.shortName },
  });
  doc.pipe(stream);

  // ---------- page chrome ----------
  const strip = (y) => {
    const g = doc.linearGradient(0, y, PAGE_W, y);
    g.stop(0, C.navy).stop(1, C.blue);
    doc.rect(0, y, PAGE_W, 7).fill(g);
  };
  const onPage = () => {
    strip(0);
    strip(PAGE_H - 7);
  };
  doc.on("pageAdded", onPage);
  onPage();

  const watermark = () => {
    if (!fs.existsSync(LOGO_PATH)) return;
    doc.save();
    doc.opacity(0.07);
    const w = 400;
    doc.image(LOGO_PATH, (PAGE_W - w) / 2, 320, { width: w });
    doc.restore();
  };

  // developer card (khali chhela page par, ekdam niche)
  const devCard = () => {
    const x = M;
    const y0 = CARD_TOP;
    doc.roundedRect(x, y0, W, DEV_H, 12).fill("#10294F");
    const bw = 128;
    doc.roundedRect(x + 14, y0 + 6, bw, 16, 8).fill("#0F3B45");
    doc.font("Helvetica-Bold").fontSize(7.4).fillColor("#22C55E")
      .text(DEVELOPER.badge, x + 14, y0 + 11, { width: bw, align: "center", lineBreak: false });

    doc.font("Helvetica-Bold").fontSize(12).fillColor("#FFFFFF")
      .text(DEVELOPER.headline, x + 14, y0 + 24, { lineBreak: false });
    doc.font("Helvetica").fontSize(7.8).fillColor("#B8C6DD")
      .text(DEVELOPER.tagline, x + 14, y0 + 40, { lineBreak: false });

    doc.moveTo(x + 14, y0 + 52).lineTo(x + W - 14, y0 + 52).lineWidth(0.6).stroke("#3B5381");
    doc.font("Helvetica-Bold").fontSize(8.4).fillColor("#FFFFFF")
      .text(DEVELOPER.name, x + 14, y0 + 56, { lineBreak: false });
    doc.font("Helvetica").fontSize(8.4).fillColor("#8FB4E8")
      .text(DEVELOPER.phone, x + 14, y0 + 56, { width: W - 28, align: "right", lineBreak: false });
  };

  // ---------- text helpers ----------
  const text = (str, x, y, w, o = {}) => {
    doc
      .font(o.bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(o.size || 9)
      .fillColor(o.color || C.text)
      .text(String(str ?? ""), x, y, {
        width: w,
        align: o.align || "left",
        lineBreak: !!o.wrap,
        ellipsis: o.wrap ? undefined : true,
        characterSpacing: o.spacing || 0,
      });
  };
  const caption = (str, x, y, w, o = {}) =>
    text(String(str).toUpperCase(), x, y, w, {
      size: 6.8,
      bold: true,
      color: o.color || C.blue,
      spacing: 0.9,
      align: o.align,
    });

  let y = 26;

  // ================= HEADER =================
  // line icons (white, nana)
  const icon = {
    phone: (x, yy) => {
      doc.save().lineWidth(0.9).strokeColor("#FFFFFF");
      doc.roundedRect(x + 2, yy, 6, 10, 1.4).stroke();
      doc.moveTo(x + 4, yy + 8).lineTo(x + 6, yy + 8).stroke();
      doc.restore();
    },
    mail: (x, yy) => {
      doc.save().lineWidth(0.9).strokeColor("#FFFFFF");
      doc.rect(x, yy + 1.5, 10, 7).stroke();
      doc.moveTo(x, yy + 1.5).lineTo(x + 5, yy + 5.5).lineTo(x + 10, yy + 1.5).stroke();
      doc.restore();
    },
    globe: (x, yy) => {
      doc.save().lineWidth(0.9).strokeColor("#FFFFFF");
      doc.circle(x + 5, yy + 5, 4.8).stroke();
      doc.ellipse(x + 5, yy + 5, 2, 4.8).stroke();
      doc.moveTo(x + 0.2, yy + 5).lineTo(x + 9.8, yy + 5).stroke();
      doc.restore();
    },
    pin: (x, yy) => {
      doc.save().lineWidth(0.9).strokeColor("#FFFFFF");
      doc.circle(x + 5, yy + 3.8, 3.6).stroke();
      doc.moveTo(x + 2.4, yy + 6.3).lineTo(x + 5, yy + 10.8).lineTo(x + 7.6, yy + 6.3).stroke();
      doc.circle(x + 5, yy + 3.8, 1.1).fill("#FFFFFF");
      doc.restore();
    },
  };

  // M K IMPEX banner + niche letterhead wali blue contact strip (ek j card)
  const bnH = 46;
  const panelH = 62;
  const hdrH = bnH + panelH;
  doc.save();
  doc.roundedRect(M, y, W, hdrH, 12).clip();
  const bg = doc.linearGradient(M, y, RIGHT, y + bnH);
  bg.stop(0, C.navy).stop(1, C.blue);
  doc.rect(M, y, W, bnH).fill(bg);
  doc.fillOpacity(0.09).circle(M + 34, y + 4, 42).fill("#FFFFFF");
  doc.fillOpacity(0.07).circle(RIGHT - 44, y + bnH, 48).fill("#FFFFFF");
  doc.fillOpacity(1);
  doc.rect(M, y + bnH, W, panelH).fill("#0F4C9A");
  doc.restore();

  text(COMPANY.shortName, M, y + 11, W, {
    bold: true,
    size: 23,
    color: "#FFFFFF",
    align: "center",
    spacing: 0.8,
  });

  const py = y + bnH;
  const ptext = (s, x, ty, w, size = 7.8) =>
    text(s, x, ty, w, { bold: true, size, color: "#FFFFFF" });
  const underlined = (s, x, ty, size, link) => {
    doc.font("Helvetica-Bold").fontSize(size);
    const tw = doc.widthOfString(s);
    ptext(s, x, ty, tw + 6, size);
    doc.moveTo(x, ty + size + 0.8).lineTo(x + tw, ty + size + 0.8).lineWidth(0.6).stroke("#FFFFFF");
    doc.link(x, ty, tw, size + 2, link);
  };

  // row 1: Hiren | Apoorva
  CONTACTS.forEach((ct, i) => {
    const x = M + 12 + i * 248;
    icon.phone(x, py + 9);
    ptext(`${ct.name} - ${ct.phone}`, x + 15, py + 10, 224);
  });
  // row 2: email | website | GST + IEC
  const r2 = py + 25;
  icon.mail(M + 12, r2 + 0);
  underlined(COMPANY.email, M + 27, r2 + 1, 7.8, `mailto:${COMPANY.email}`);
  icon.globe(M + 160, r2);
  underlined(WEBSITE_LABEL, M + 175, r2 + 1, 7.8, WEBSITE);
  ptext(`GST NO - ${COMPANY.gstin}  |  IEC NO - ${IEC_NO}`, M + 285, r2 + 1, 232, 7.4);
  // row 3: address
  const r3 = py + 41;
  icon.pin(M + 12, r3);
  ptext(FULL_ADDRESS, M + 27, r3 + 1, W - 40, 7.8);

  y += hdrH + 12;

  // ================= BILLED TO (BUYER) + DETAILS CARDS =================
  const b = invoice.buyer;
  const up = (s) => String(s || "").toUpperCase();
  const leftW = 292;
  const gap = 14;
  const rightX = M + leftW + gap;
  const rightW = W - leftW - gap;

  doc.font("Helvetica").fontSize(8.5);
  const addrH = doc.heightOfString(up(b.address), { width: leftW - 28 });
  const leftH = 12 + 12 + 16 + addrH + 8 + 3 * 14 + 8;
  const detailRows = [
    ["P I NO:-", invoice.piNo || "-"],
    ["P.I Date", dmy(invoice.date)],
    ["Dispatch Date", dmy(invoice.dispatchDate)],
    ["Payment Terms", invoice.paymentTerms],
    ["Delivery Terms", invoice.deliveryTerms],
    ["Destination", invoice.destination],
    ["P.O. No.", invoice.poNo],
    ["P.O. Date", dmy(invoice.poDate)],
  ];
  const rightH = 12 + 12 + 6 + detailRows.length * 14 + 8;
  const cardH = Math.max(leftH, rightH);

  doc.roundedRect(M, y, leftW, cardH, 9).fillAndStroke(C.light, C.line);
  doc.roundedRect(M, y + 12, 3.5, 22, 1.5).fill(C.blue);
  caption("Billed To  |  Buyer", M + 14, y + 12, leftW - 28);
  text(up(b.name), M + 14, y + 26, leftW - 28, { bold: true, size: 11.5, color: C.navy });
  text(up(b.address), M + 14, y + 43, leftW - 28, { size: 8.5, color: C.muted, wrap: true });
  let by = y + 43 + addrH + 8;
  [
    ["GSTIN / UIN", b.gstin],
    ["State", b.state],
    ["Mobile", b.mobile],
  ].forEach(([l, v]) => {
    text(up(l), M + 14, by, 72, { size: 7.4, bold: true, color: C.muted });
    text(up(v) || "-", M + 88, by - 0.5, leftW - 102, { bold: true, size: 8.6 });
    by += 14;
  });

  doc.roundedRect(rightX, y, rightW, cardH, 9).fillAndStroke("#FFFFFF", C.line);
  doc.roundedRect(rightX, y + 12, 3.5, 22, 1.5).fill(C.blue);
  caption("PROFORMA INVOICE", rightX + 14, y + 12, rightW - 28);
  let dy = y + 35;
  detailRows.forEach(([l, v], i) => {
    text(l, rightX + 14, dy, 70, { size: 7.8, color: C.muted });
    text(v || "-", rightX + 84, dy - 0.5, rightW - 98, {
      bold: true,
      size: 8.6,
      align: "right",
    });
    if (i < detailRows.length - 1) {
      doc
        .moveTo(rightX + 14, dy + 11.5)
        .lineTo(rightX + rightW - 14, dy + 11.5)
        .lineWidth(0.4)
        .stroke(C.line);
    }
    dy += 14;
  });
  y += cardH + 12;

  // ================= ITEMS TABLE =================
  const ALIGN = ["center", "left", "center", "center", "right", "right", "center", "right"];
  const drawTableHeader = () => {
    doc.roundedRect(M, y, W, 24, 6).fill(C.navy);
    ["#", "Description of Goods", "HSN/SAC", "BAG/CTN", "Qty", "Rate", "Per", "Amount"].forEach((l, i) => {
      const pad = ALIGN[i] === "center" ? 2 : 8;
      text(l.toUpperCase(), COL_X[i] + pad, y + 8.5, COLS[i] - pad * 2, {
        bold: true,
        size: 6.9,
        color: "#FFFFFF",
        align: ALIGN[i],
        spacing: 0.6,
      });
    });
    y += 24;
  };

  drawTableHeader();

  invoice.items.forEach((it, idx) => {
    doc.font("Helvetica").fontSize(8);
    const noteH = it.note ? doc.heightOfString(it.note, { width: COLS[1] - 16 }) : 0;
    const bagLabel = String(it.bagCtnLabel || "").trim().toUpperCase();
    const bagQtyVal = Number(it.bagCtn) || 0;
    const bagH = bagLabel ? 10 : 0;
    const rowH = Math.max(8 + 11 + (noteH ? noteH + 1 : 0) + 4, 8 + 11 + bagH + 4);

    if (y + rowH > BOTTOM - 10) {
      doc.addPage();
      y = 30;
      text(`${COMPANY.shortName}   |   ${dmy(invoice.date)}`, M, y, W, {
        size: 7.5,
        color: C.muted,
        spacing: 0.5,
      });
      y += 16;
      drawTableHeader();
    }

    if (idx % 2 === 1) doc.rect(M, y, W, rowH).fill(C.zebra);
    const ty = y + 7;
    // number badge
    doc.circle(COL_X[0] + COLS[0] / 2, ty + 4, 8).fill(C.light);
    text(idx + 1, COL_X[0], ty + 0.8, COLS[0], {
      align: "center",
      bold: true,
      size: 7.4,
      color: C.navy,
    });
    text(`CABLE TIE ${it.description}`, COL_X[1] + 8, ty, COLS[1] - 16, {
      bold: true,
      color: C.navy,
    });
    if (it.note) {
      text(it.note, COL_X[1] + 8, ty + 12, COLS[1] - 16, {
        size: 7.8,
        color: C.muted,
        wrap: true,
      });
    }
    text(it.hsn, COL_X[2], ty, COLS[2], { align: "center", size: 8.5 });
    if (bagQtyVal > 0 || bagLabel) {
      if (bagQtyVal > 0) {
        text(qtyFmt(bagQtyVal), COL_X[3] + 2, ty, COLS[3] - 4, {
          align: "center",
          bold: true,
          size: 8.6,
        });
      }
      if (bagLabel) {
        text(bagLabel, COL_X[3] + 2, bagQtyVal > 0 ? ty + 11 : ty, COLS[3] - 4, {
          align: "center",
          size: 6.8,
          color: C.muted,
          bold: true,
        });
      }
    } else {
      text("-", COL_X[3], ty, COLS[3], { align: "center", color: C.muted });
    }
    text(qtyFmt(it.quantity), COL_X[4] + 2, ty, COLS[4] - 10, { align: "right", size: 8.5 });
    text(inr(it.rate), COL_X[5] + 2, ty, COLS[5] - 10, { align: "right", size: 8.5 });
    text(it.per, COL_X[6], ty, COLS[6], { align: "center", size: 8 });
    text(inr(it.amount), COL_X[7] + 2, ty, COLS[7] - 10, { align: "right", bold: true, size: 8.5 });
    doc.moveTo(M, y + rowH).lineTo(RIGHT, y + rowH).lineWidth(0.4).stroke(C.line);
    y += rowH;
  });
  doc.moveTo(M, y).lineTo(RIGHT, y).lineWidth(1.2).stroke(C.navy);
  y += 12;

  if (y + FOOTER_H > CARD_TOP - 8) {
    doc.addPage();
    y = 36;
  }

  // ================= TOTALS =================
  const totW = 212;
  const totX = RIGHT - totW;
  const leftColW = totX - M - 16;

  // total quantity & total BAG/CTN chips
  const totalBagCtn =
    invoice.totalBagCtn ??
    invoice.items.reduce((s, it) => s + (Number(it.bagCtn) || 0), 0);
  const chipGap = 10;
  const chipW = (leftColW - chipGap) / 2;

  doc.roundedRect(M, y, chipW, 44, 8).fillAndStroke(C.light, C.line);
  caption("Total Quantity", M + 12, y + 9, chipW - 24);
  text(qtyFmt(invoice.totalQuantity), M + 12, y + 21, chipW - 24, {
    bold: true,
    size: 13.5,
    color: C.navy,
  });

  const bagChipX = M + chipW + chipGap;
  doc.roundedRect(bagChipX, y, chipW, 44, 8).fillAndStroke(C.light, C.line);
  caption("Total BAG / CTN", bagChipX + 12, y + 9, chipW - 24);
  text(qtyFmt(totalBagCtn), bagChipX + 12, y + 21, chipW - 24, {
    bold: true,
    size: 13.5,
    color: C.navy,
  });

  // amount in words (chip ni niche, left column ma)
  const aw = amountInWords(payable);
  doc.font("Helvetica-Bold").fontSize(8.8);
  const awH = doc.heightOfString(aw, { width: leftColW - 28 });
  const awBoxH = 18 + awH + 8;
  const awY = y + 52;
  doc.roundedRect(M, awY, leftColW, awBoxH, 8).fillAndStroke(C.light, C.line);
  doc.roundedRect(M, awY + 7, 3.5, 18, 1.5).fill(C.blue);
  caption("Amount in Words", M + 14, awY + 7, leftColW - 28);
  text(aw, M + 14, awY + 18, leftColW - 28, { bold: true, size: 8.8, color: C.navy, wrap: true });

  // sub total / gst / round off
  text("Sub Total", totX + 6, y + 2, 100, { size: 9, color: C.muted });
  text(inr(invoice.subTotal), totX, y + 2, totW - 6, { size: 9.5, bold: true, align: "right" });
  text(`GST @${invoice.gstRate}%`, totX + 6, y + 18, 100, { size: 9, color: C.muted });
  text(inr(invoice.gstAmount), totX, y + 18, totW - 6, { size: 9.5, bold: true, align: "right" });

  const tag =
    roundOff > 0
      ? { bg: "#ECFDF3", fg: "#027A48", label: `+ ${inr(roundOff)}` }
      : roundOff < 0
      ? { bg: "#FFF4E5", fg: "#B54708", label: `- ${inr(Math.abs(roundOff))}` }
      : { bg: C.light, fg: C.muted, label: inr(0) };
  text("Round Off", totX + 6, y + 34, 100, { size: 9, color: C.muted });
  doc.roundedRect(RIGHT - 6 - 62, y + 31, 62, 16, 8).fill(tag.bg);
  text(tag.label, RIGHT - 6 - 62, y + 35.5, 62, {
    bold: true,
    size: 8.6,
    color: tag.fg,
    align: "center",
  });
  doc.moveTo(totX, y + 52).lineTo(RIGHT, y + 52).lineWidth(0.5).stroke(C.line);

  const pg = doc.linearGradient(totX, y + 58, RIGHT, y + 106);
  pg.stop(0, C.navy).stop(1, C.blue);
  doc.roundedRect(totX, y + 58, totW, 48, 10).fill(pg);
  caption("Total Amount", totX + 16, y + 67, totW - 32, { color: C.sky });
  text(`Rs. ${inr(payable)}`, totX + 16, y + 80, totW - 32, {
    bold: true,
    size: 15,
    color: "#FFFFFF",
  });

  y += Math.max(52 + awBoxH, 106) + 8;

  // ================= BANK + QR =================
  const bankW = 292;
  const rowsH = 86;
  doc.roundedRect(M, y, bankW, rowsH, 9).fillAndStroke("#FFFFFF", C.line);
  doc.roundedRect(M, y + 14, 3.5, 22, 1.5).fill(C.blue);
  caption("Company Bank Details", M + 14, y + 14, bankW - 28);
  let ky = y + 26;
  [
    ["Bank Name", BANK.name],
    ["A/c No.", BANK.account],
    ["Branch", BANK.branch],
    ["IFSC Code", BANK.ifsc],
    ["SWIFT Code", BANK.swift],
  ].forEach(([l, v]) => {
    text(l, M + 14, ky, 70, { size: 7.8, color: C.muted });
    text(v, M + 84, ky - 0.5, bankW - 98, { bold: true, size: 8.6 });
    ky += 11.6;
  });

  const qrCardX = M + bankW + 14;
  const qrCardW = W - bankW - 14;
  doc.roundedRect(qrCardX, y, qrCardW, rowsH, 9).fillAndStroke(C.light, C.line);
  caption("Scan & Pay", qrCardX + 14, y + 14, 100);
  text("UPI ID", qrCardX + 14, y + 32, 100, { size: 7.5, color: C.muted });
  text(UPI_ID, qrCardX + 14, y + 43, 100, { bold: true, size: 8.6, color: C.navy });
  text("Amount is already filled in the QR code.", qrCardX + 14, y + 60, 92, {
    size: 7,
    color: C.muted,
    wrap: true,
  });
  const qrSize = 66;
  doc.roundedRect(qrCardX + qrCardW - qrSize - 20, y + 4, qrSize + 12, qrSize + 12, 8).fill("#FFFFFF");
  doc.image(qrBuffer, qrCardX + qrCardW - qrSize - 14, y + 10, {
    width: qrSize,
    height: qrSize,
  });
  y += rowsH + 9;

  // ================= DECLARATION =================
  const adminNames = CONTACTS.map((c) => c.name).join(" & ");
  const sigW = 175;
  const decW = W - sigW - 14;
  doc.moveTo(M, y).lineTo(RIGHT, y).lineWidth(0.7).stroke(C.line);
  caption("Declaration", M, y + 10, decW);
  text(DECLARATION, M, y + 22, decW, { size: 7.4, color: C.muted, wrap: true });
  doc.font("Helvetica").fontSize(7.4);
  const decH = doc.heightOfString(DECLARATION, { width: decW });

  text("E. & O.E", RIGHT - sigW, y + 10, sigW, { size: 7.2, color: C.muted, align: "right" });
  text(COMPANY.shortName, RIGHT - sigW, y + 21, sigW, {
    size: 8.4,
    bold: true,
    color: C.navy,
    align: "right",
  });
  text(adminNames, RIGHT - sigW, y + 32, sigW, {
    size: 7.6,
    bold: true,
    color: C.muted,
    align: "right",
  });
  y += Math.max(22 + decH, 43) + 7;

  // ================= T & C (red) =================
  doc.font("Helvetica").fontSize(7.4);
  const tcH = doc.heightOfString(RED_NOTE, { width: W - 28 });
  const tcBoxH = 16 + tcH + 6;
  doc.roundedRect(M, y, W, tcBoxH, 7).fill(C.redBg);
  doc.roundedRect(M, y, 3.5, tcBoxH, 1.5).fill(C.red);
  caption("T & C", M + 14, y + 6, 100, { color: C.red });
  text(RED_NOTE, M + 14, y + 16, W - 28, { size: 7.4, color: C.red, wrap: true });
  y += tcBoxH;

  // ---------- chhelle badha page par watermark + developer card ----------
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    watermark();
    if (i === range.start + range.count - 1) devCard();
  }

  doc.end();
};