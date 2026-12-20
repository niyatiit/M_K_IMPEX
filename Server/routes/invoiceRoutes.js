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
import { protect , mainOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect); // badha routes mate login jaruri

router.patch("/:id/payment-status",mainOnly, setPaymentStatus);
router.route("/").get(listInvoices).post(createInvoice);
router.route("/:id").get(getInvoice).put(updateInvoice).delete(deleteInvoice);
router.get("/:id/qr", getInvoiceQr);
router.get("/:id/pdf", downloadInvoicePdf);

export default router;