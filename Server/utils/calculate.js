import { GST_RATE, HSN_CODE } from "../config/cableTies.js";

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// Round off: paise 50 ke vadhu hoy to +1 rupiyo, 50 thi ochi hoy to paise kadhi nakho
export const applyRoundOff = (subTotal, gstAmount) => {
  const raw = round2(Number(subTotal) + Number(gstAmount));
  const cents = Math.round(raw * 100);
  const whole = Math.floor(cents / 100);
  const totalAmount = cents % 100 >= 50 ? whole + 1 : whole;
  return { roundOff: round2(totalAmount - raw), totalAmount };
};

export const calculateTotals = (rawItems) => {
  const items = rawItems.map((i) => {
    const quantity = Number(i.quantity);
    const rate = Number(i.rate);
    return {
      description: i.description,
      note: (i.note || "").trim(),
      hsn: HSN_CODE, // static, user na badli sake
      bagCtn: Number(i.bagCtn) || 0,
      bagCtnLabel: (i.bagCtnLabel || "").trim().toUpperCase(),
      quantity,
      rate,
      per: i.per,
      amount: round2(quantity * rate),
    };
  });

  const totalQuantity = round2(items.reduce((s, i) => s + i.quantity, 0));
  const totalBagCtn = round2(items.reduce((s, i) => s + i.bagCtn, 0));
  const subTotal = round2(items.reduce((s, i) => s + i.amount, 0));
  const gstAmount = round2((subTotal * GST_RATE) / 100);
  const { roundOff, totalAmount } = applyRoundOff(subTotal, gstAmount);

  return {
    items,
    totalQuantity,
    totalBagCtn,
    subTotal,
    gstRate: GST_RATE,
    gstAmount,
    roundOff,
    totalAmount,
  };
};