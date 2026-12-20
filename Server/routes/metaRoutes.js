import express from "express";
import {
  CABLE_TIE_GROUPS,
  HSN_CODE,
  PO_NO,
  GST_RATE,
  COMPANY_GSTIN,
  UPI_ID,
} from "../config/cableTies.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.get("/form-data", protect, (req, res) => {
  res.json({
    cableTieGroups: CABLE_TIE_GROUPS,
    hsn: HSN_CODE,
    poNo: PO_NO,
    gstRate: GST_RATE,
    companyGstin: COMPANY_GSTIN,
    upiId: UPI_ID,
  });
});

export default router;