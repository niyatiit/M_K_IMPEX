import QRCode from "qrcode";
import { UPI_ID, UPI_NAME } from "../config/cableTies.js";

export const buildUpiLink = (amount, note = "") => {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_NAME,
    am: Number(amount).toFixed(2),
    cu: "INR",
  });
  if (note) params.set("tn", note);
  return `upi://pay?${params.toString()}`;
};

// PNG data URL (PDF ane frontend banne ma vapray)
export const generateUpiQr = (amount, note = "") =>
  QRCode.toDataURL(buildUpiLink(amount, note), {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 300,
  });