import { GST_RATE, HSN_CODE } from "../config/cableTies.js";

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const calculateTotals = (rawItems) => {
  const items = rawItems.map((i) => {
    const quantity = Number(i.quantity);
    const rate = Number(i.rate);
    return {
      description: i.description,
      note: (i.note || "").trim(),
      hsn: HSN_CODE, // static, user na badli sake
      quantity,
      rate,
      per: i.per,
      amount: round2(quantity * rate),
    };
  });

  const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
  const subTotal = round2(items.reduce((s, i) => s + i.amount, 0));
  const gstAmount = round2((subTotal * GST_RATE) / 100);
  const totalAmount = round2(subTotal + gstAmount);

  return { items, totalQuantity, subTotal, gstRate: GST_RATE, gstAmount, totalAmount };
};