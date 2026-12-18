// GSTIN: exactly 15 character, official format
// 2 digit state code + 5 letter + 4 digit + 1 letter + 1 (1-9/A-Z) + Z + 1 (digit/letter)
const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const isValidGstin = (g) => GSTIN_REGEX.test(g);

// Aajni date India (IST) pramane, "YYYY-MM-DD" format ma
export const todayIST = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });