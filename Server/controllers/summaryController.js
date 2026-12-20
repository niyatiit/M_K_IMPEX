import Invoice from "../models/Invoice.js";

const TZ = "Asia/Kolkata";
const round2 = (n) => Math.round(((n || 0) + Number.EPSILON) * 100) / 100;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pad = (n) => String(n).padStart(2, "0");
const dateParts = { date: "$date", timezone: TZ };

const fyLabel = (fy) => `${fy}-${fy + 1}`;
// April-December = fy year, January-March = fy + 1
const calYear = (fy, month) => (month >= 4 ? fy : fy + 1);
const istStart = (y, m) => new Date(`${y}-${pad(m)}-01T00:00:00+05:30`);

const cleanTotals = (t = {}) => {
  const totalAmount = round2(t.totalAmount);
  const receivedAmount = round2(t.receivedAmount);
  return {
    invoices: t.invoices || 0,
    totalQuantity: t.totalQuantity || 0,
    subTotal: round2(t.subTotal),
    gstAmount: round2(t.gstAmount),
    totalAmount,
    receivedAmount,
    pendingAmount: round2(totalAmount - receivedAmount),
    paidInvoices: t.paidInvoices || 0,
    unpaidInvoices: (t.invoices || 0) - (t.paidInvoices || 0),
  };
};

const isPaid = { $eq: ["$paymentStatus", "paid"] };

const sums = {
  invoices: { $sum: 1 },
  totalQuantity: { $sum: "$totalQuantity" },
  subTotal: { $sum: "$subTotal" },
  gstAmount: { $sum: "$gstAmount" },
  totalAmount: { $sum: "$totalAmount" },
  receivedAmount: { $sum: { $cond: [isPaid, "$totalAmount", 0] } },
  paidInvoices: { $sum: { $cond: [isPaid, 1, 0] } },
};

// GET /api/summary?fy=2026&month=12&buyer=sf
// fy=2026  ->  FY 2026-2027 (1 Apr 2026 - 31 Mar 2027)
// month    ->  calendar month (1-12), fy ni andar
export const getSummary = async (req, res) => {
  const fy = req.query.fy ? Number(req.query.fy) : null;
  const month = req.query.month ? Number(req.query.month) : null;
  const buyer = (req.query.buyer || "").trim();

  if (fy !== null && !(Number.isInteger(fy) && fy >= 2000 && fy <= 2100)) {
    return res.status(400).json({ message: "Invalid financial year" });
  }
  if (month !== null && !(Number.isInteger(month) && month >= 1 && month <= 12)) {
    return res.status(400).json({ message: "Invalid month" });
  }
  if (month !== null && fy === null) {
    return res.status(400).json({ message: "Select a financial year with the month" });
  }

  const match = {};
  if (fy && !month) {
    match.date = { $gte: istStart(fy, 4), $lt: istStart(fy + 1, 4) };
  }
  if (fy && month) {
    const y = calYear(fy, month);
    const next = month === 12 ? istStart(y + 1, 1) : istStart(y, month + 1);
    match.date = { $gte: istStart(y, month), $lt: next };
  }
  if (buyer) match["buyer.name"] = new RegExp(escapeRegex(buyer), "i");

  const [result] = await Invoice.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [{ $group: { _id: null, ...sums } }],
        monthly: [
          {
            $group: {
              _id: { year: { $year: dateParts }, month: { $month: dateParts } },
              ...sums,
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ],
        byBuyer: [
          {
            $group: {
              _id: "$buyer.name",
              invoices: { $sum: 1 },
              totalAmount: { $sum: "$totalAmount" },
            },
          },
          { $sort: { totalAmount: -1 } },
          { $limit: 10 },
        ],
      },
    },
  ]);

  let monthly = result.monthly.map((m) => ({
    year: m._id.year,
    month: m._id.month,
    fy: fyLabel(m._id.month >= 4 ? m._id.year : m._id.year - 1),
    ...cleanTotals(m),
  }));

  // FY select hoy (month vagar) to April thi March sudhi badha 12 mahina batavo
  if (fy && !month) {
    const order = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
    monthly = order.map((mo) => {
      const y = calYear(fy, mo);
      const found = monthly.find((m) => m.month === mo && m.year === y);
      return found || { year: y, month: mo, fy: fyLabel(fy), ...cleanTotals() };
    });
  }

  // FY dropdown mate (badha invoices ma thi)
  const fys = await Invoice.aggregate([
    { $project: { y: { $year: dateParts }, m: { $month: dateParts } } },
    {
      $group: {
        _id: { $cond: [{ $gte: ["$m", 4] }, "$y", { $subtract: ["$y", 1] }] },
      },
    },
    { $sort: { _id: -1 } },
  ]);

  res.json({
    filters: { fy, fyLabel: fy ? fyLabel(fy) : null, month, buyer },
    totals: cleanTotals(result.totals[0]),
    monthly,
    byBuyer: result.byBuyer.map((b) => ({
      buyer: b._id,
      invoices: b.invoices,
      totalAmount: round2(b.totalAmount),
    })),
    availableFinancialYears: fys.map((f) => ({ fy: f._id, label: fyLabel(f._id) })),
  });
};