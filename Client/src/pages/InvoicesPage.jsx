import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileDown,
  FileText,
  Loader2,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  buildFallbackPdfName,
  dmy,
  extractFilename,
  inr,
} from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";
import LoadingSpinner from "../components/LoadingSpinner";

export default function InvoicesPage() {
  const { isMainAdmin } = useAuth();
  const toast = useToast();

  const [invoices, setInvoices] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | paid | unpaid
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadInvoices = useCallback(
    async (q = "") => {
      setLoading(true);
      try {
        const res = await api.listInvoices(q.trim());
        setInvoices(res?.invoices || []);
      } catch (err) {
        toast.error(err?.message || "Failed to fetch invoices.");
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      loadInvoices(query);
    }, 250);
    return () => clearTimeout(t);
  }, [query, loadInvoices]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return invoices;
    return invoices.filter((i) => i.paymentStatus === statusFilter);
  }, [invoices, statusFilter]);

  const counts = useMemo(() => {
    const paid = invoices.filter((i) => i.paymentStatus === "paid").length;
    return { all: invoices.length, paid, unpaid: invoices.length - paid };
  }, [invoices]);

  const handleTogglePayment = async (inv) => {
    if (!isMainAdmin) return;
    const nextStatus = inv.paymentStatus === "paid" ? "unpaid" : "paid";
    setBusyId(`pay-${inv._id}`);
    try {
      await api.setPaymentStatus(inv._id, nextStatus);
      setInvoices((prev) =>
        prev.map((item) =>
          item._id === inv._id ? { ...item, paymentStatus: nextStatus } : item
        )
      );
      toast.success(
        `Invoice #${inv.invoiceNo} marked as ${nextStatus.toUpperCase()}.`
      );
    } catch (err) {
      toast.error(err?.message || "Could not update payment status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadPdf = async (inv) => {
    setBusyId(`pdf-${inv._id}`);
    try {
      const res = await api.downloadInvoicePdf(inv._id);
      const blob = await res.blob();
      const filename = extractFilename(
        res.headers.get("content-disposition"),
        buildFallbackPdfName(inv)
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
      toast.error(err?.message || "Failed to download PDF.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteInvoice(deleteTarget._id);
      setInvoices((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      toast.success(`Invoice #${deleteTarget.invoiceNo} deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || "Failed to delete invoice.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="mk-caption">Proforma Ledger</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-mk-navy">
            All Invoices
          </h1>
        </div>
        <Link to="/invoices/new" className="mk-btn-primary w-full sm:w-auto">
          <PlusCircle className="h-4 w-4" />
          New Proforma Invoice
        </Link>
      </div>

      {/* Search & Status Filters */}
      <div className="mk-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mk-muted" />
          <input
            type="text"
            className="mk-input pl-10"
            placeholder="Search by buyer name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `All (${counts.all})` },
            { id: "paid", label: `Paid (${counts.paid})` },
            { id: "unpaid", label: `Unpaid (${counts.unpaid})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition min-h-[38px] ${
                statusFilter === tab.id
                  ? "mk-gradient text-white shadow-sm"
                  : "bg-mk-light text-mk-navy hover:bg-mk-sky/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="mk-card">
          <LoadingSpinner
            label="Loading invoices..."
            hint="Fetching records from the live server."
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mk-card p-12 text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-mk-light text-mk-blue flex items-center justify-center">
            <FileText className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-mk-navy">No invoices found</h2>
          <p className="mt-1 text-sm text-mk-muted">
            {query || statusFilter !== "all"
              ? "Try clearing your search or status filter."
              : "Create your first proforma invoice to see it here."}
          </p>
          {!query && statusFilter === "all" && (
            <Link to="/invoices/new" className="mt-5 mk-btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Invoice
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block mk-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-mk-navy text-white text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">No.</th>
                    <th className="py-3.5 px-4">Buyer Name</th>
                    <th className="py-3.5 px-4">Invoice Date</th>
                    <th className="py-3.5 px-4">Dispatch</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mk-line">
                  {filtered.map((inv, idx) => {
                    const isPaid = inv.paymentStatus === "paid";
                    return (
                      <tr
                        key={inv._id}
                        className={`transition hover:bg-mk-light/70 ${
                          idx % 2 === 1 ? "bg-mk-zebra" : "bg-white"
                        }`}
                      >
                        <td className="py-3.5 px-4 font-extrabold text-sm text-mk-navy">
                          #{inv.invoiceNo}
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            to={`/invoices/${inv._id}`}
                            className="font-bold text-sm text-mk-navy hover:text-mk-blue transition"
                          >
                            {inv.buyer?.name}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-sm text-mk-muted">
                          {dmy(inv.date)}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-mk-muted">
                          {inv.dispatchDate ? dmy(inv.dispatchDate) : "-"}
                        </td>
                        <td className="py-3.5 px-4 text-right font-extrabold text-sm text-mk-navy tabular-nums">
                          ₹{inr(inv.totalAmount)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isMainAdmin ? (
                            <button
                              type="button"
                              onClick={() => handleTogglePayment(inv)}
                              disabled={busyId === `pay-${inv._id}`}
                              title="Click to toggle Paid / Unpaid (Main Admin only)"
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition ${
                                isPaid
                                  ? "bg-mk-greenBg text-mk-greenText hover:bg-emerald-100"
                                  : "bg-mk-amberBg text-mk-amberText hover:bg-amber-100"
                              }`}
                            >
                              {busyId === `pay-${inv._id}` ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : isPaid ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                              {isPaid ? "Paid" : "Unpaid"}
                            </button>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                                isPaid
                                  ? "bg-mk-greenBg text-mk-greenText"
                                  : "bg-mk-amberBg text-mk-amberText"
                              }`}
                            >
                              {isPaid ? "Paid" : "Unpaid"}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/invoices/${inv._id}`}
                              title="Preview & PDF"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-mk-line bg-white text-mk-navy hover:bg-mk-light hover:text-mk-blue transition"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              to={`/invoices/${inv._id}/edit`}
                              title="Edit Invoice"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-mk-line bg-white text-mk-navy hover:bg-mk-light hover:text-mk-blue transition"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDownloadPdf(inv)}
                              disabled={busyId === `pdf-${inv._id}`}
                              title="Download Official PDF"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-mk-line bg-white text-mk-blue hover:bg-mk-light transition disabled:opacity-50"
                            >
                              {busyId === `pdf-${inv._id}` ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <FileDown className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(inv)}
                              title="Delete Invoice"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-mk-line bg-white text-mk-red hover:bg-mk-redBg hover:border-red-200 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {filtered.map((inv) => {
              const isPaid = inv.paymentStatus === "paid";
              return (
                <div key={inv._id} className="mk-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-extrabold text-mk-blue">
                        INV #{inv.invoiceNo}
                      </span>
                      <Link
                        to={`/invoices/${inv._id}`}
                        className="block text-base font-extrabold text-mk-navy leading-snug truncate"
                      >
                        {inv.buyer?.name}
                      </Link>
                      <p className="text-xs text-mk-muted mt-0.5">
                        Date: {dmy(inv.date)}
                        {inv.dispatchDate ? ` · Dispatch: ${dmy(inv.dispatchDate)}` : ""}
                      </p>
                    </div>
                    <span className="text-base font-extrabold text-mk-navy shrink-0 tabular-nums">
                      ₹{inr(inv.totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-mk-line">
                    {isMainAdmin ? (
                      <button
                        type="button"
                        onClick={() => handleTogglePayment(inv)}
                        disabled={busyId === `pay-${inv._id}`}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                          isPaid
                            ? "bg-mk-greenBg text-mk-greenText"
                            : "bg-mk-amberBg text-mk-amberText"
                        }`}
                      >
                        {busyId === `pay-${inv._id}` ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : isPaid ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {isPaid ? "Paid" : "Unpaid"}
                      </button>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                          isPaid
                            ? "bg-mk-greenBg text-mk-greenText"
                            : "bg-mk-amberBg text-mk-amberText"
                        }`}
                      >
                        {isPaid ? "Paid" : "Unpaid"}
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/invoices/${inv._id}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mk-light text-mk-navy"
                        aria-label="View invoice"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/invoices/${inv._id}/edit`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mk-light text-mk-navy"
                        aria-label="Edit invoice"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(inv)}
                        disabled={busyId === `pdf-${inv._id}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mk-light text-mk-blue"
                        aria-label="Download PDF"
                      >
                        {busyId === `pdf-${inv._id}` ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileDown className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(inv)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mk-redBg text-mk-red"
                        aria-label="Delete invoice"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Proforma Invoice?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete Invoice #${deleteTarget.invoiceNo} for ${deleteTarget.buyer?.name}? This cannot be undone.`
            : ""
        }
        confirmText="Delete Invoice"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
