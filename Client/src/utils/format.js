const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

export const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n) || 0);

export const inrWhole = (n) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

export const qtyFmt = (n) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 3,
  }).format(Number(n) || 0);

export const dmy = (d) => {
  if (!d) return "-";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
};

export const toInputDate = (d) => {
  if (!d) return "";
  const str = String(d);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

export const todayIST = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

// Indian GSTIN format: 15 chars
const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const isValidGstin = (g) => GSTIN_REGEX.test(String(g || "").trim().toUpperCase());

// Optional P I NO: up to 15 alphanumeric characters
const PI_NO_REGEX = /^[A-Z0-9]{0,15}$/;
export const isValidPiNo = (v) => {
  const s = String(v || "").trim().toUpperCase();
  return s === "" || s === "-" || PI_NO_REGEX.test(s);
};

// Mirrors Server/utils/calculate.js
export const applyRoundOff = (subTotal, gstAmount) => {
  const raw = round2(Number(subTotal || 0) + Number(gstAmount || 0));
  const cents = Math.round(raw * 100);
  const whole = Math.floor(cents / 100);
  const totalAmount = cents % 100 >= 50 ? whole + 1 : whole;
  return { roundOff: round2(totalAmount - raw), totalAmount };
};

export const calculateTotals = (rawItems, gstRate = 18, hsn = "392690") => {
  const items = rawItems.map((i) => {
    const quantity = Number(i.quantity) || 0;
    const rate = Number(i.rate) || 0;
    return {
      description: i.description || "",
      note: (i.note || "").trim(),
      hsn: i.hsn || hsn,
      bagCtn: Number(i.bagCtn) || 0,
      bagCtnLabel: String(i.bagCtnLabel || "").trim().toUpperCase(),
      quantity,
      rate,
      per: i.per === "KG" ? "KG" : "PKT",
      amount: round2(quantity * rate),
    };
  });

  const totalQuantity = round2(items.reduce((s, i) => s + i.quantity, 0));
  const totalBagCtn = round2(items.reduce((s, i) => s + i.bagCtn, 0));
  const subTotal = round2(items.reduce((s, i) => s + i.amount, 0));
  const gstAmount = round2((subTotal * gstRate) / 100);
  const { roundOff, totalAmount } = applyRoundOff(subTotal, gstAmount);

  return {
    items,
    totalQuantity,
    totalBagCtn,
    subTotal,
    gstRate,
    gstAmount,
    roundOff,
    totalAmount,
  };
};

// Indian number system amount in words
const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];
const below100 = (n) =>
  n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
const below1000 = (n) =>
  n >= 100
    ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " + below100(n % 100) : ""}`
    : below100(n);

export const toWordsIndian = (num) => {
  const n = Math.max(0, Math.round(Number(num) || 0));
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

export const amountInWords = (rupees) => `${toWordsIndian(rupees)} Rupees Only`;

export const extractFilename = (disposition, fallback) => {
  if (!disposition) return fallback;
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match ? match[1] : fallback;
};

export const buildFallbackPdfName = (invoice) => {
  const buyer = String(invoice?.buyer?.name || "invoice")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const day = toInputDate(invoice?.date) || todayIST();
  return `Proforma-${buyer || "invoice"}-${day}.pdf`;
};
