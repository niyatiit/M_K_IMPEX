import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  FileDown,
  Loader2,
  Printer,
  Settings2,
  Trash2,
} from "lucide-react";
import { api } from "../api/client";
import { loadMainAdminDetails } from "../config/defaults";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  buildFallbackPdfName,
  extractFilename,
} from "../utils/format";
import AdminDetailsModal from "../components/AdminDetailsModal";
import ConfirmModal from "../components/ConfirmModal";
import InvoiceSheet from "../components/InvoiceSheet";
import LoadingSpinner from "../components/LoadingSpinner";

export default function InvoiceViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isMainAdmin } = useAuth();

  const [invoice, setInvoice] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [adminDetails, setAdminDetails] = useState(() => loadMainAdminDetails());
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [togglingPay, setTogglingPay] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [invRes, qrRes] = await Promise.all([
        api.getInvoice(id),
        api.getInvoiceQr(id).catch(() => null),
      ]);
      setInvoice(invRes?.invoice || null);
      if (qrRes?.qr) setQrDataUrl(qrRes.qr);
    } catch (err) {
      toast.error(err?.message || "Failed to load invoice.");
      navigate("/invoices");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDownloadServerPdf = async () => {
    if (!invoice) return;
    setDownloading(true);
    try {
      const res = await api.downloadInvoicePdf(invoice._id);
      const blob = await res.blob();
      const filename = extractFilename(
        res.headers.get("content-disposition"),
        buildFallbackPdfName(invoice)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Official PDF downloaded.");
    } catch (err) {
      toast.error(
        err?.message ||
          "Server PDF download failed. You can also use Print / Save PDF."
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleTogglePayment = async () => {
    if (!isMainAdmin || !invoice) return;
    const nextStatus = invoice.paymentStatus === "paid" ? "unpaid" : "paid";
    setTogglingPay(true);
    try {
      const res = await api.setPaymentStatus(invoice._id, nextStatus);
      setInvoice(res?.invoice || { ...invoice, paymentStatus: nextStatus });
      toast.success(`Invoice marked as ${nextStatus.toUpperCase()}.`);
    } catch (err) {
      toast.error(err?.message || "Could not update payment status.");
    } finally {
      setTogglingPay(false);
    }
  };

  const handleDelete = async () => {
    if (!invoice) return;
    setDeleting(true);
    try {
      await api.deleteInvoice(invoice._id);
      toast.success(`Invoice #${invoice.invoiceNo} deleted.`);
      navigate("/invoices");
    } catch (err) {
      toast.error(err?.message || "Failed to delete invoice.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner
          label="Loading invoice preview..."
          hint="Generating UPI QR code and fetching invoice details."
        />
      </div>
    );
  }

  if (!invoice) return null;

  const isPaid = invoice.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
      {/* Toolbar (hidden on print) */}
      <div className="no-print mk-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Link
              to="/invoices"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-mk-muted hover:text-mk-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Invoices
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-mk-navy">
                Invoice #{invoice.invoiceNo}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                  isPaid
                    ? "bg-mk-greenBg text-mk-greenText"
                    : "bg-mk-amberBg text-mk-amberText"
                }`}
              >
                {isPaid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                {isPaid ? "Paid" : "Unpaid"}
              </span>
            </div>
          </div>

          {isMainAdmin && (
            <button
              type="button"
              onClick={handleTogglePayment}
              disabled={togglingPay}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition min-h-[44px] ${
                isPaid
                  ? "border border-amber-200 bg-mk-amberBg text-mk-amberText hover:bg-amber-100"
                  : "border border-emerald-200 bg-mk-greenBg text-mk-greenText hover:bg-emerald-100"
              }`}
            >
              {togglingPay ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPaid ? (
                <Clock className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {isPaid ? "Mark as Unpaid" : "Mark as Paid"}
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5 pt-3 border-t border-mk-line">
          <button
            type="button"
            onClick={handleDownloadServerPdf}
            disabled={downloading}
            className="mk-btn-primary flex-1 sm:flex-none"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            Download Official PDF
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="mk-btn-secondary flex-1 sm:flex-none"
          >
            <Printer className="h-4 w-4 text-mk-blue" />
            Print / Save This Format
          </button>

          {isMainAdmin && (
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="mk-btn-secondary flex-1 sm:flex-none"
            >
              <Settings2 className="h-4 w-4 text-mk-blue" />
              Edit Admin Details
            </button>
          )}

          <Link
            to={`/invoices/${invoice._id}/edit`}
            className="mk-btn-secondary flex-1 sm:flex-none"
          >
            <Edit3 className="h-4 w-4" />
            Edit
          </Link>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-mk-redBg px-4 py-2.5 text-sm font-semibold text-mk-red hover:bg-red-100 transition min-h-[44px] w-full sm:w-auto sm:ml-auto"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Exact PDF-format Invoice Sheet */}
      <InvoiceSheet
        invoice={invoice}
        qrDataUrl={qrDataUrl}
        adminDetails={adminDetails}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete Proforma Invoice?"
        description={`Are you sure you want to permanently delete Invoice #${invoice.invoiceNo} for ${invoice.buyer?.name}?`}
        confirmText="Delete Invoice"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => !deleting && setDeleteOpen(false)}
      />

      {isMainAdmin && (
        <AdminDetailsModal
          open={adminModalOpen}
          value={adminDetails}
          onSave={(next) => {
            setAdminDetails(next);
            toast.success("Main Admin PDF header details updated.");
          }}
          onClose={() => setAdminModalOpen(false)}
        />
      )}
    </div>
  );
}
