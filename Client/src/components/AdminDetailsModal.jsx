import { useEffect, useState } from "react";
import { RotateCcw, Save, ShieldCheck, X } from "lucide-react";
import {
  DEFAULT_ADMIN_DETAILS,
  resetMainAdminDetails,
  saveMainAdminDetails,
} from "../config/defaults";

/**
 * Main Admin ONLY modal to confirm or customize the owner/company/bank/terms details
 * rendered on the frontend PDF/print preview sheet.
 * Sub admins never see or edit these details.
 */
export default function AdminDetailsModal({ open, value, onSave, onClose }) {
  const [form, setForm] = useState(value || DEFAULT_ADMIN_DETAILS);

  useEffect(() => {
    if (open) {
      setForm(value || DEFAULT_ADMIN_DETAILS);
    }
  }, [open, value]);

  if (!open) return null;

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));
  const updateBank = (key, val) =>
    setForm((prev) => ({ ...prev, bank: { ...prev.bank, [key]: val } }));

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMainAdminDetails(form);
    onSave(form);
    onClose();
  };

  const handleReset = () => {
    const defaults = resetMainAdminDetails();
    setForm(defaults);
    onSave(defaults);
  };

  return (
    <div className="no-print fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-mk-dark/55 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-mk-line shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 mk-gradient text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight">
                Main Admin PDF Details
              </h2>
              <p className="text-xs text-mk-sky mt-0.5">
                Only Main Admins can review or edit header, owner &amp; bank details on the PDF preview.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:text-white hover:bg-white/15 transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <p className="mk-caption mb-3">Company &amp; Owner Header</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="mk-label">Company Name</label>
                <input
                  className="mk-input"
                  value={form.companyName}
                  onChange={(e) => update("companyName", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mk-label">Main Admin Name(s)</label>
                <input
                  className="mk-input"
                  value={form.ownerNames}
                  onChange={(e) => update("ownerNames", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mk-label">GSTIN / UIN</label>
                <input
                  className="mk-input uppercase"
                  value={form.gstin}
                  onChange={(e) => update("gstin", e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div>
                <label className="mk-label">E-Mail</label>
                <input
                  type="email"
                  className="mk-input"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mk-label">Website</label>
                <input
                  className="mk-input"
                  value={form.website}
                  onChange={(e) => update("website", e.target.value)}
                />
              </div>
              <div>
                <label className="mk-label">UPI ID</label>
                <input
                  className="mk-input"
                  value={form.upiId}
                  onChange={(e) => update("upiId", e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mk-label">Registered Address</label>
                <textarea
                  rows={2}
                  className="mk-input min-h-[70px] resize-y"
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-mk-line pt-4">
            <p className="mk-caption mb-3">Company Bank Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="mk-label">Bank Name</label>
                <input
                  className="mk-input"
                  value={form.bank.name}
                  onChange={(e) => updateBank("name", e.target.value)}
                />
              </div>
              <div>
                <label className="mk-label">A/c No.</label>
                <input
                  className="mk-input"
                  value={form.bank.account}
                  onChange={(e) => updateBank("account", e.target.value)}
                />
              </div>
              <div>
                <label className="mk-label">Branch</label>
                <input
                  className="mk-input"
                  value={form.bank.branch}
                  onChange={(e) => updateBank("branch", e.target.value)}
                />
              </div>
              <div>
                <label className="mk-label">IFSC Code</label>
                <input
                  className="mk-input uppercase"
                  value={form.bank.ifsc}
                  onChange={(e) => updateBank("ifsc", e.target.value.toUpperCase())}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mk-label">SWIFT Code</label>
                <input
                  className="mk-input uppercase"
                  value={form.bank.swift}
                  onChange={(e) => updateBank("swift", e.target.value.toUpperCase())}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-mk-line pt-4 space-y-3.5">
            <p className="mk-caption">Declaration &amp; T &amp; C</p>
            <div>
              <label className="mk-label">Declaration</label>
              <textarea
                rows={2}
                className="mk-input min-h-[64px] resize-y"
                value={form.declaration}
                onChange={(e) => update("declaration", e.target.value)}
              />
            </div>
            <div>
              <label className="mk-label">Terms &amp; Conditions (Red Box)</label>
              <textarea
                rows={3}
                className="mk-input min-h-[80px] resize-y"
                value={form.terms}
                onChange={(e) => update("terms", e.target.value)}
              />
            </div>
          </div>

          <div className="bg-mk-light border border-mk-line rounded-xl px-4 py-3 text-xs text-mk-muted">
            Note: These changes apply to this browser&apos;s interactive PDF/print preview only.
            Official server-side PDFs use the live backend settings without altering backend code.
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-mk-line">
            <button
              type="button"
              onClick={handleReset}
              className="mk-btn-secondary w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Default
            </button>
            <div className="flex flex-col-reverse sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="mk-btn-secondary w-full sm:w-auto"
              >
                Cancel
              </button>
              <button type="submit" className="mk-btn-primary w-full sm:w-auto">
                <Save className="h-4 w-4" />
                Save for PDF Preview
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
