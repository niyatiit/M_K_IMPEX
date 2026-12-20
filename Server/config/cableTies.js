export const CABLE_TIE_GROUPS = [
  { group: "2.5 mm", sizes: ["100 X 2.5", "150 X 2.5"] },
  { group: "3.6 mm", sizes: ["150 X 3.6", "200 X 3.6", "250 X 3.6", "300 X 3.6"] },
  {
    group: "4.8 mm",
    sizes: ["200 X 4.8", "250 X 4.8", "300 X 4.8", "350 X 4.8", "400 X 4.8", "450 X 4.8"],
  },
];

export const CABLE_TIE_SIZES = CABLE_TIE_GROUPS.flatMap((g) => g.sizes);

// Fixed values
export const HSN_CODE = "392690";
export const PO_NO = "PUR/F/0201";
export const GST_RATE = 18;
export const COMPANY_GSTIN = "24ABZFM9759L1Z0";

// UPI (QR code mate)
export const UPI_ID = "69790501@ubin";
export const UPI_NAME = "M K IMPEX";