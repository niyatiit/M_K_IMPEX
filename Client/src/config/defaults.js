// Mirrors Server/config/company.js and Server/config/cableTies.js
// Main Admin details are displayed in the invoice/PDF format (never Sub Admin).

export const DEFAULT_ADMIN_DETAILS = {
  companyName: "M K IMPEX",
  address:
    "11, VISHALA GOLD IND. ESTATE, B/H GRND VISHALA ESTATE, 200 ft S.P.RING ROAD, ODHAV, AHMEDABAD-382415",
  gstin: "24ABZFM9759L1Z0",
  iecNo: "ABZFM9759L",
  ownerNames: "Hiren Patel & Apoorva Patel",
  website: "https://www.mkimpex.in/",
  websiteLabel: "www.mkimpex.in",
  email: "mkimpex2324@gmail.com",
  contacts: [
    { name: "Hiren Patel", phone: "+91 96385 12828", role: "Main Admin" },
    { name: "Apoorva Patel", phone: "+91 95377 01102", role: "Main Admin" },
    { name: "Office", phone: "+91 98700 76191", role: "Support Desk" },
  ],
  bank: {
    name: "UNION BANK OF INDIA",
    account: "313505010077463",
    branch: "AHMEDABAD-OLD VADEJ",
    ifsc: "UBIN0531359",
    swift: "UBININBBELB",
  },
  upiId: "69790501@ubin",
  declaration:
    "We Declare that this invoice shows the actual price of the goods described and that all particular are true and correct.",
  terms:
    "The material is as per our standard specifications, and therefore, no replacement. Sample will be provided If you have any doubts, we recommend checking the sample before placing your order. Please note that the material is non-returnable.",
};

export const DEVELOPER_INFO = {
  badge: "Available for applications",
  headline: "Making business work smarter.",
  tagline: "Created with intention & clean code.",
  name: "Niyati Patel",
  phone: "+91 8849127548",
};

export const DEFAULT_FORM_META = {
  cableTieGroups: [
    { group: "2.5 mm", sizes: ["100 X 2.5", "150 X 2.5"] },
    { group: "3.6 mm", sizes: ["150 X 3.6", "200 X 3.6", "250 X 3.6", "300 X 3.6"] },
    {
      group: "4.8 mm",
      sizes: [
        "200 X 4.8",
        "250 X 4.8",
        "300 X 4.8",
        "350 X 4.8",
        "400 X 4.8",
        "450 X 4.8",
      ],
    },
  ],
  hsn: "392690",
  poNo: "PUR/F/0201",
  gstRate: 18,
  companyGstin: "24ABZFM9759L1Z0",
  upiId: "69790501@ubin",
};

export const STORAGE_KEYS = {
  token: "mk_invoice_token",
  user: "mk_invoice_user",
  adminDetails: "mk_invoice_main_admin_details_v1",
};

export const loadMainAdminDetails = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.adminDetails);
    if (!raw) return DEFAULT_ADMIN_DETAILS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_ADMIN_DETAILS,
      ...parsed,
      bank: { ...DEFAULT_ADMIN_DETAILS.bank, ...(parsed.bank || {}) },
      contacts:
        Array.isArray(parsed.contacts) && parsed.contacts.length
          ? parsed.contacts
          : DEFAULT_ADMIN_DETAILS.contacts,
    };
  } catch {
    return DEFAULT_ADMIN_DETAILS;
  }
};

export const saveMainAdminDetails = (details) => {
  try {
    localStorage.setItem(STORAGE_KEYS.adminDetails, JSON.stringify(details));
  } catch {
    // ignore storage errors
  }
};

export const resetMainAdminDetails = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.adminDetails);
  } catch {
    // ignore
  }
  return DEFAULT_ADMIN_DETAILS;
};

export const MONTH_NAMES = [
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
];

export const MONTH_SHORT = {
  1: "Jan",
  2: "Feb",
  3: "Mar",
  4: "Apr",
  5: "May",
  6: "Jun",
  7: "Jul",
  8: "Aug",
  9: "Sep",
  10: "Oct",
  11: "Nov",
  12: "Dec",
};
