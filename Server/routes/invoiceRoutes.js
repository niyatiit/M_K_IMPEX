import express from "express";
import {
  createInvoice,
  listInvoices,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  setPaymentStatus,
  getInvoiceQr,
  downloadInvoicePdf,
} from "../controllers/invoiceController.js";
import { protect, mainOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect); // badha routes mate login jaruri

router.route("/").get(listInvoices).post(createInvoice);

// /:id/... vala routes pehla, pachi /:id
router.patch("/:id/payment-status", mainOnly, setPaymentStatus); // khali main admin
router.get("/:id/qr", getInvoiceQr);
router.get("/:id/pdf", downloadInvoicePdf);

router.route("/:id").get(getInvoice).put(updateInvoice).delete(deleteInvoice);

export default router;