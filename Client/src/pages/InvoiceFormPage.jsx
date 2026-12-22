import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { api } from "../api/client";
import {
  DEFAULT_FORM_META,
  loadMainAdminDetails,
} from "../config/defaults";
import { useToast } from "../context/ToastContext";
import {
  amountInWords,
  calculateTotals,
  inr,
  isValidGstin,
  isValidPiNo,
  qtyFmt,
  todayIST,
  toInputDate,
} from "../utils/format";
import AdminDetailsModal from "../components/AdminDetailsModal";
import BuyerAutocomplete from "../components/BuyerAutocomplete";
import InvoiceSheet from "../components/InvoiceSheet";
import LoadingSpinner from "../components/LoadingSpinner";

const emptyItem = (defaultSize = "100 X 2.5") => ({
  description: defaultSize,
  note: "",
  bagCtn: "",
  bagCtnLabel: "",
  quantity: "",
  rate: "",
  per: "PKT",
});

export default function InvoiceFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [meta, setMeta] = useState(DEFAULT_FORM_META);
  const [adminDetails, setAdminDetails] = useState(() => loadMainAdminDetails());
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [originalDate, setOriginalDate] = useState(null);

  const [form, setForm] = useState({
    piNo: "",
    date: todayIST(),
    dispatchDate: "",
    paymentTerms: "100% ADVANCE",
    deliveryTerms: "EX WORK SHOP",
    destination: "",
    poNo: "",
    poDate: "",
    buyer: {
      name: "",
      address: "",
      gstin: "",
      state: "GUJARAT",
      mobile: "",
    },
    items: [emptyItem()],
  });

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      try {
        const metaRes = await api.getFormMeta().catch(() => null);
        if (!active) return;
        if (metaRes?.cableTieGroups) {
          setMeta(metaRes);
        }

        if (isEdit) {
          const invRes = await api.getInvoice(id);
          if (!active) return;
          const inv = invRes?.invoice;
          if (!inv) throw new Error("Invoice not found");
          const invDate = toInputDate(inv.date);
          setOriginalDate(invDate);
          setForm({
            piNo: inv.piNo || "",
            date: invDate,
            dispatchDate: toInputDate(inv.dispatchDate),
            paymentTerms: inv.paymentTerms || "",
            deliveryTerms: inv.deliveryTerms || "",
            destination: inv.destination || "",
            poNo: inv.poNo || "",
            poDate: toInputDate(inv.poDate),
            buyer: {
              name: inv.buyer?.name || "",
              address: inv.buyer?.address || "",
              gstin: inv.buyer?.gstin || "",
              state: inv.buyer?.state || "GUJARAT",
              mobile: inv.buyer?.mobile || "",
            },
            items: (inv.items || []).map((it) => ({
              description: it.description,
              note: it.note || "",
              bagCtn: it.bagCtn ? String(it.bagCtn) : "",
              bagCtnLabel: it.bagCtnLabel || "",
              quantity: String(it.quantity),
              rate: String(it.rate),
              per: it.per || "PKT",
            })),
          });
        }
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load invoice data.");
        if (isEdit) navigate("/invoices");
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate, toast]);

  const totals = useMemo(
    () => calculateTotals(form.items, meta.gstRate || 18, meta.hsn || "392690"),
    [form.items, meta.gstRate, meta.hsn]
  );

  const gstinClean = form.buyer.gstin.trim().toUpperCase();
  const gstinOk = isValidGstin(gstinClean);

  const updateBuyer = (key, val) =>
    setForm((prev) => ({
      ...prev,
      buyer: { ...prev.buyer, [key]: val },
    }));

  const handleSelectBuyer = (buyer) => {
    setForm((prev) => ({
      ...prev,
      buyer: {
        name: buyer.name || "",
        address: buyer.address || "",
        gstin: (buyer.gstin || "").toUpperCase(),
        state: buyer.state || "GUJARAT",
        mobile: buyer.mobile || "",
      },
    }));
    toast.info(`Auto-filled buyer: ${buyer.name}`);
  };

  const updateItem = (idx, key, val) =>
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, [key]: val } : it)),
    }));

  const addItem = () => {
    const fallbackSize =
      meta.cableTieGroups?.[0]?.sizes?.[0] || "100 X 2.5";
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem(fallbackSize)] }));
  };

  const removeItem = (idx) => {
    setForm((prev) => {
      if (prev.items.length === 1) return prev;
      return { ...prev, items: prev.items.filter((_, i) => i !== idx) };
    });
  };

  const validate = () => {
    if (!isValidPiNo(form.piNo)) {
      return "P I NO:- must be alphanumeric (letters and numbers only) and up to 15 characters.";
    }
    if (!form.date) return "Invoice date is required.";
    const unchanged = isEdit && originalDate && form.date === originalDate;
    if (!unchanged && form.date < todayIST()) {
      return "Invoice date cannot be in the past. Please choose today or a future date.";
    }
    if (!form.buyer.name.trim() || !form.buyer.address.trim()) {
      return "Buyer name and address are required.";
    }
    if (!gstinClean) return "Buyer GSTIN is required.";
    if (gstinClean.length !== 15) return "Buyer GSTIN must be exactly 15 characters.";
    if (!gstinOk) return "Buyer GSTIN format is invalid (e.g., 24AFNFS6360K1ZH).";
    if (!form.items.length) return "Add at least one cable tie item.";

    for (let i = 0; i < form.items.length; i += 1) {
      const it = form.items[i];
      if (!it.description) return `Item ${i + 1}: select a cable tie size.`;
      if (it.bagCtn !== "" && (Number.isNaN(Number(it.bagCtn)) || Number(it.bagCtn) < 0))
        return `Item ${i + 1}: BAG/CTN must be 0 or greater.`;
      if (!(Number(it.quantity) > 0))
        return `Item ${i + 1}: quantity must be greater than 0.`;
      if (it.rate === "" || Number(it.rate) < 0 || Number.isNaN(Number(it.rate)))
        return `Item ${i + 1}: enter a valid rate.`;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const msg = validate();
    if (msg) {
      setError(msg);
      toast.error(msg);
      return;
    }

    const cleanPiNo = form.piNo.trim().toUpperCase();
    const payload = {
      piNo: cleanPiNo === "-" ? "" : cleanPiNo,
      date: form.date,
      dispatchDate: form.dispatchDate || undefined,
      paymentTerms: form.paymentTerms.trim(),
      deliveryTerms: form.deliveryTerms.trim(),
      destination: form.destination.trim(),
      poNo: form.poNo.trim(),
      poDate: form.poDate || undefined,
      buyer: {
        name: form.buyer.name.trim(),
        address: form.buyer.address.trim(),
        gstin: gstinClean,
        state: form.buyer.state.trim(),
        mobile: form.buyer.mobile.trim(),
      },
      items: form.items.map((it) => ({
        description: it.description,
        note: (it.note || "").trim(),
        bagCtn: it.bagCtn === "" ? 0 : Number(it.bagCtn),
        bagCtnLabel: (it.bagCtnLabel || "").trim().toUpperCase(),
        quantity: Number(it.quantity),
        rate: Number(it.rate),
        per: it.per === "KG" ? "KG" : "PKT",
      })),
    };

    setSubmitting(true);
    try {
      const res = isEdit
        ? await api.updateInvoice(id, payload)
        : await api.createInvoice(payload);
      const saved = res?.invoice;
      toast.success(
        isEdit
          ? `Invoice #${saved?.invoiceNo || ""} updated successfully!`
          : `Invoice #${saved?.invoiceNo || ""} created successfully!`
      );
      if (saved?._id) {
        navigate(`/invoices/${saved._id}`);
      } else {
        navigate("/invoices");
      }
    } catch (err) {
      setError(err?.message || "Failed to save invoice.");
      toast.error(err?.message || "Failed to save invoice.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewInvoice = useMemo(
    () => ({
      piNo: form.piNo.trim().toUpperCase() === "-" ? "" : form.piNo.trim().toUpperCase(),
      date: form.date,
      dispatchDate: form.dispatchDate || null,
      paymentTerms: form.paymentTerms,
      deliveryTerms: form.deliveryTerms,
      destination: form.destination,
      poNo: form.poNo.trim(),
      poDate: form.poDate || null,
      buyer: form.buyer,
      ...totals,
    }),
    [form, totals]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSpinner
          label={isEdit ? "Loading invoice..." : "Preparing invoice builder..."}
          hint="Fetching cable tie metadata from the live server."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={isEdit ? `/invoices/${id}` : "/invoices"}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-mk-muted hover:text-mk-navy mb-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-mk-navy">
            {isEdit ? "Edit Proforma Invoice" : "Create Proforma Invoice"}
          </h1>
          <p className="text-xs sm:text-sm text-mk-muted mt-0.5">
            Invoice header uses Main Admin details ({adminDetails.ownerNames}).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="mk-btn-secondary flex-1 sm:flex-none"
          >
            <Settings2 className="h-4 w-4 text-mk-blue" />
            Admin Details
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="mk-btn-secondary flex-1 sm:flex-none"
          >
            <Eye className="h-4 w-4 text-mk-blue" />
            {showPreview ? "Back to Form" : "Live PDF Preview"}
          </button>
        </div>
      </div>

      {showPreview ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-mk-light border border-mk-sky px-4 py-3 text-xs sm:text-sm text-mk-navy flex items-center justify-between gap-3">
            <span className="font-medium">
              Previewing live A4 PDF layout (QR code generates after saving).
            </span>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="font-bold text-mk-blue hover:underline shrink-0"
            >
              Edit Details
            </button>
          </div>
          <InvoiceSheet invoice={previewInvoice} adminDetails={adminDetails} />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-mk-redBg px-4 py-3 text-sm text-mk-red">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Buyer + Invoice Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Buyer Card */}
            <div className="lg:col-span-7 mk-card p-5 sm:p-6 relative overflow-hidden">
              <span className="absolute left-0 top-5 h-7 w-1 rounded-r-full bg-mk-blue" />
              <p className="mk-caption">Billed To | Buyer</p>
              <h2 className="text-base font-extrabold text-mk-navy mt-0.5 mb-4">
                Buyer Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mk-label">Buyer Name * (auto-suggests saved buyers)</label>
                  <BuyerAutocomplete
                    value={form.buyer.name}
                    onChange={(val) => updateBuyer("name", val)}
                    onSelect={handleSelectBuyer}
                    placeholder="e.g. SF ENTERPRISES"
                  />
                </div>

                <div>
                  <label className="mk-label">Full Address *</label>
                  <textarea
                    rows={3}
                    className="mk-input min-h-[82px] resize-y"
                    placeholder="Street, area, city, pincode"
                    value={form.buyer.address}
                    onChange={(e) => updateBuyer("address", e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-1">
                    <label className="mk-label">GSTIN / UIN * (15 chars)</label>
                    <div className="relative">
                      <input
                        className={`mk-input uppercase pr-8 ${
                          gstinClean.length > 0 && !gstinOk
                            ? "border-amber-400 focus:border-amber-500"
                            : ""
                        }`}
                        maxLength={15}
                        placeholder="24AFNFS6360K1ZH"
                        value={form.buyer.gstin}
                        onChange={(e) =>
                          updateBuyer("gstin", e.target.value.toUpperCase())
                        }
                        required
                      />
                      {gstinOk && (
                        <CheckCircle2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <p
                      className={`mt-1 text-[10px] font-semibold ${
                        gstinClean.length === 0
                          ? "text-mk-muted"
                          : gstinOk
                          ? "text-mk-greenText"
                          : "text-mk-amberText"
                      }`}
                    >
                      {gstinClean.length === 0
                        ? "Required format: 24XXXXX0000X1ZX"
                        : gstinOk
                        ? "Valid GSTIN"
                        : `${gstinClean.length}/15 chars`}
                    </p>
                  </div>

                  <div>
                    <label className="mk-label">State</label>
                    <input
                      className="mk-input uppercase"
                      placeholder="GUJARAT"
                      value={form.buyer.state}
                      onChange={(e) => updateBuyer("state", e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="mk-label">Mobile</label>
                    <input
                      type="tel"
                      className="mk-input"
                      placeholder="+91 98765 43210"
                      value={form.buyer.mobile}
                      onChange={(e) => updateBuyer("mobile", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Proforma Invoice Card */}
            <div className="lg:col-span-5 mk-card p-5 sm:p-6 relative overflow-hidden">
              <span className="absolute left-0 top-5 h-7 w-1 rounded-r-full bg-mk-blue" />
              <p className="mk-caption">Document Meta</p>
              <h2 className="text-base font-extrabold text-mk-navy mt-0.5 mb-4">
                PROFORMA INVOICE
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="mk-label">P I NO:- (optional, max 15 alphanumeric)</label>
                  <input
                    className="mk-input uppercase"
                    maxLength={15}
                    placeholder="- (leave blank if not needed)"
                    value={form.piNo}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        piNo: e.target.value
                          .replace(/[^a-zA-Z0-9]/g, "")
                          .toUpperCase()
                          .slice(0, 15),
                      }))
                    }
                  />
                  <p className="mt-1 text-[10px] font-semibold text-mk-muted">
                    {form.piNo
                      ? `${form.piNo.length}/15 characters (letters & numbers only)`
                      : "Default: - (optional, admin can leave blank or enter up to 15 letters/numbers)"}
                  </p>
                </div>

                <div>
                  <label className="mk-label">Invoice / P.I Date *</label>
                  <input
                    type="date"
                    className="mk-input"
                    min={isEdit && originalDate && originalDate < todayIST() ? originalDate : todayIST()}
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="mk-label">Dispatch Date</label>
                  <input
                    type="date"
                    className="mk-input"
                    value={form.dispatchDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dispatchDate: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mk-label">Payment Terms</label>
                  <input
                    className="mk-input"
                    placeholder="100% ADVANCE"
                    value={form.paymentTerms}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, paymentTerms: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mk-label">Delivery Terms</label>
                  <input
                    className="mk-input"
                    placeholder="EX WORK SHOP"
                    value={form.deliveryTerms}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, deliveryTerms: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mk-label">Destination</label>
                  <input
                    className="mk-input uppercase"
                    placeholder="UNJHA"
                    value={form.destination}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, destination: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mk-label">P.O. No. (optional)</label>
                  <input
                    className="mk-input"
                    placeholder="e.g. PUR/F/0201"
                    value={form.poNo}
                    onChange={(e) => setForm((p) => ({ ...p, poNo: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="mk-label">P.O. Date</label>
                  <input
                    type="date"
                    className="mk-input"
                    value={form.poDate}
                    onChange={(e) => setForm((p) => ({ ...p, poDate: e.target.value }))}
                  />
                </div>

                <div className="sm:col-span-2 rounded-xl bg-mk-light border border-mk-line px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-mk-muted">
                    Fixed HSN Code
                  </span>
                  <span className="font-bold text-mk-navy">
                    HSN {meta.hsn}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items Section */}
          <div className="mk-card p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <p className="mk-caption">Description of Goods</p>
                <h2 className="text-base font-extrabold text-mk-navy">
                  Cable Tie Line Items
                </h2>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="mk-btn-secondary w-full sm:w-auto"
              >
                <Plus className="h-4 w-4 text-mk-blue" />
                Add Item
              </button>
            </div>

            <div className="space-y-3.5">
              {form.items.map((it, idx) => {
                const lineAmount = (Number(it.quantity) || 0) * (Number(it.rate) || 0);
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-mk-zebra border border-mk-line p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-extrabold text-mk-navy">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-mk-navy text-white text-[11px]">
                          {idx + 1}
                        </span>
                        Line Item #{idx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-mk-navy tabular-nums">
                          ₹{inr(lineAmount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={form.items.length === 1}
                          className="h-8 w-8 rounded-lg flex items-center justify-center text-mk-red hover:bg-mk-redBg disabled:opacity-30 transition"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-4">
                        <label className="mk-label">Cable Tie Size *</label>
                        <select
                          className="mk-input"
                          value={it.description}
                          onChange={(e) =>
                            updateItem(idx, "description", e.target.value)
                          }
                          required
                        >
                          {(meta.cableTieGroups || []).map((grp) => (
                            <optgroup key={grp.group} label={`${grp.group} Series`}>
                              {grp.sizes.map((size) => (
                                <option key={size} value={size}>
                                  CABLE TIE {size}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <label className="mk-label">Note (optional)</label>
                        <input
                          className="mk-input"
                          placeholder="e.g. MLOK UV BLACK"
                          value={it.note}
                          onChange={(e) => updateItem(idx, "note", e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:col-span-5 gap-2.5">
                        <div>
                          <label className="mk-label">BAG/CTN (number)</label>
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="mk-input tabular-nums"
                            placeholder="1"
                            value={it.bagCtn}
                            onChange={(e) =>
                              updateItem(idx, "bagCtn", e.target.value)
                            }
                          />
                        </div>

                        <div>
                          <label className="mk-label">BAG / CTN Text</label>
                          <input
                            list="bag-ctn-options"
                            className="mk-input uppercase"
                            placeholder="BAG / CTN"
                            value={it.bagCtnLabel}
                            onChange={(e) =>
                              updateItem(idx, "bagCtnLabel", e.target.value.toUpperCase())
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:col-span-12 gap-2.5">
                        <div>
                          <label className="mk-label">Qty *</label>
                          <input
                            type="number"
                            step="any"
                            min="0.001"
                            className="mk-input tabular-nums"
                            placeholder="600"
                            value={it.quantity}
                            onChange={(e) =>
                              updateItem(idx, "quantity", e.target.value)
                            }
                            required
                          />
                        </div>

                        <div>
                          <label className="mk-label">Rate (₹) *</label>
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="mk-input tabular-nums"
                            placeholder="12.30"
                            value={it.rate}
                            onChange={(e) => updateItem(idx, "rate", e.target.value)}
                            required
                          />
                        </div>

                        <div>
                          <label className="mk-label">Per *</label>
                          <select
                            className="mk-input"
                            value={it.per}
                            onChange={(e) => updateItem(idx, "per", e.target.value)}
                          >
                            <option value="PKT">PKT</option>
                            <option value="KG">KG</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <datalist id="bag-ctn-options">
                <option value="BAG" />
                <option value="CTN" />
                <option value="BAG / CTN" />
                <option value="BOX" />
                <option value="PKT" />
                <option value="ROLL" />
              </datalist>
            </div>
          </div>

          {/* Totals Summary Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-mk-light border border-mk-line p-4">
                  <p className="mk-caption">Total Quantity</p>
                  <p className="mt-1 text-2xl font-extrabold text-mk-navy tabular-nums">
                    {qtyFmt(totals.totalQuantity)}
                  </p>
                </div>
                <div className="rounded-2xl bg-mk-light border border-mk-line p-4">
                  <p className="mk-caption">Total BAG / CTN</p>
                  <p className="mt-1 text-2xl font-extrabold text-mk-navy tabular-nums">
                    {qtyFmt(totals.totalBagCtn)}
                  </p>
                </div>
                <div className="sm:col-span-2 rounded-2xl bg-mk-light border border-mk-line p-4 flex items-start gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-mk-blue shrink-0 mt-0.5" />
                  <div>
                    <p className="mk-caption">PDF Header Source</p>
                    <p className="mt-1 text-xs font-bold text-mk-navy leading-snug">
                      Main Admin: {adminDetails.ownerNames}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-mk-light border border-mk-line p-4 relative overflow-hidden">
                <span className="absolute left-0 top-3.5 h-6 w-1 rounded-r-full bg-mk-blue" />
                <p className="mk-caption">Amount in Words</p>
                <p className="mt-1 text-sm font-bold text-mk-navy">
                  {amountInWords(totals.totalAmount)}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 mk-card p-5 space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-mk-muted">Sub Total</span>
                  <span className="font-bold text-mk-text tabular-nums">
                    ₹{inr(totals.subTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mk-muted">GST @{meta.gstRate || 18}%</span>
                  <span className="font-bold text-mk-text tabular-nums">
                    ₹{inr(totals.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-mk-muted">Round Off</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                      totals.roundOff > 0
                        ? "bg-mk-greenBg text-mk-greenText"
                        : totals.roundOff < 0
                        ? "bg-mk-amberBg text-mk-amberText"
                        : "bg-mk-light text-mk-muted"
                    }`}
                  >
                    {totals.roundOff > 0
                      ? `+ ${inr(totals.roundOff)}`
                      : totals.roundOff < 0
                      ? `- ${inr(Math.abs(totals.roundOff))}`
                      : "0.00"}
                  </span>
                </div>
              </div>

              <div className="rounded-xl mk-gradient px-4 py-3.5 text-white">
                <p className="text-[10px] font-bold uppercase tracking-widest text-mk-sky">
                  Total Amount
                </p>
                <p className="text-2xl font-extrabold tabular-nums mt-0.5">
                  Rs. {inr(totals.totalAmount)}
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mk-btn-primary w-full min-h-[48px] text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Invoice...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {isEdit ? "Update & Preview Invoice" : "Save & Generate Invoice"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      <AdminDetailsModal
        open={adminModalOpen}
        value={adminDetails}
        onSave={(next) => {
          setAdminDetails(next);
          toast.success("Main Admin PDF details updated for preview.");
        }}
        onClose={() => setAdminModalOpen(false)}
      />
    </div>
  );
}
