import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  IndianRupee,
  Package,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { api } from "../api/client";
import { MONTH_NAMES } from "../config/defaults";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { dmy, inr, qtyFmt } from "../utils/format";
import LoadingSpinner from "../components/LoadingSpinner";
import MonthlyChart from "../components/MonthlyChart";

export default function DashboardPage() {
  const { user, isMainAdmin } = useAuth();
  const toast = useToast();

  // Filters (Main Admin only)
  const [fy, setFy] = useState("");
  const [month, setMonth] = useState("");
  const [buyerFilter, setBuyerFilter] = useState("");

  const [summary, setSummary] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const invoicesReq = api.listInvoices();
        const requests = isMainAdmin
          ? [
              api.getSummary({
                fy: fy || undefined,
                month: fy && month ? month : undefined,
                buyer: buyerFilter.trim() || undefined,
              }),
              invoicesReq,
            ]
          : [invoicesReq];

        const results = await Promise.all(requests);
        if (isMainAdmin) {
          setSummary(results[0]);
          setRecentInvoices((results[1]?.invoices || []).slice(0, 6));
        } else {
          setRecentInvoices((results[0]?.invoices || []).slice(0, 8));
        }
      } catch (err) {
        toast.error(err?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isMainAdmin, fy, month, buyerFilter, toast]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleResetFilters = () => {
    setFy("");
    setMonth("");
    setBuyerFilter("");
  };

  const totals = summary?.totals || {
    invoices: 0,
    totalQuantity: 0,
    subTotal: 0,
    gstAmount: 0,
    totalAmount: 0,
    receivedAmount: 0,
    pendingAmount: 0,
    paidInvoices: 0,
    unpaidInvoices: 0,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl mk-gradient p-5 sm:p-7 text-white shadow-card">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-8 h-44 w-44 rounded-full bg-white/10"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-mk-sky">
              {isMainAdmin ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Main Admin Dashboard
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5" />
                  Sub Admin Workspace
                </>
              )}
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              {isMainAdmin
                ? "Track proforma revenue, payment collections, and manage all invoices."
                : "Create and manage proforma invoices. Owner & financial summaries are reserved for Main Admins."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition min-h-[44px]"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              to="/invoices/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-mk-navy shadow hover:bg-mk-light transition min-h-[44px]"
            >
              <PlusCircle className="h-4 w-4" />
              New Invoice
            </Link>
          </div>
        </div>
      </div>

      {/* Main Admin Summary Section */}
      {isMainAdmin && (
        <>
          {/* Filter Bar */}
          <div className="mk-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-mk-blue" />
                <p className="mk-caption">Filter Financial Summary</p>
              </div>
              {(fy || month || buyerFilter) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-mk-blue hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mk-label">Financial Year</label>
                <select
                  className="mk-input"
                  value={fy}
                  onChange={(e) => {
                    setFy(e.target.value);
                    if (!e.target.value) setMonth("");
                  }}
                >
                  <option value="">All Financial Years</option>
                  {(summary?.availableFinancialYears || []).map((f) => (
                    <option key={f.fy} value={f.fy}>
                      FY {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mk-label">Month (within FY)</label>
                <select
                  className="mk-input disabled:bg-gray-50 disabled:text-gray-400"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  disabled={!fy}
                >
                  <option value="">All 12 Months</option>
                  {MONTH_NAMES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mk-label">Buyer Name</label>
                <input
                  type="text"
                  className="mk-input"
                  placeholder="Filter by buyer..."
                  value={buyerFilter}
                  onChange={(e) => setBuyerFilter(e.target.value)}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner
              label="Loading financial summary..."
              hint="Fetching live data from m-k-impex.onrender.com"
            />
          ) : (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="mk-card p-5 relative overflow-hidden">
                  <span className="absolute left-0 top-4 h-7 w-1 rounded-r-full bg-mk-blue" />
                  <div className="flex items-center justify-between">
                    <p className="mk-caption">Total Billed</p>
                    <TrendingUp className="h-4 w-4 text-mk-blue" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-mk-navy tabular-nums">
                    ₹{inr(totals.totalAmount)}
                  </p>
                  <p className="mt-1 text-xs text-mk-muted">
                    {totals.invoices} invoices · GST ₹{inr(totals.gstAmount)}
                  </p>
                </div>

                <div className="mk-card p-5 relative overflow-hidden">
                  <span className="absolute left-0 top-4 h-7 w-1 rounded-r-full bg-emerald-500" />
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.09em] text-mk-greenText">
                      Received (Paid)
                    </p>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-mk-greenText tabular-nums">
                    ₹{inr(totals.receivedAmount)}
                  </p>
                  <p className="mt-1 text-xs text-mk-muted">
                    {totals.paidInvoices} paid invoice(s)
                  </p>
                </div>

                <div className="mk-card p-5 relative overflow-hidden">
                  <span className="absolute left-0 top-4 h-7 w-1 rounded-r-full bg-amber-500" />
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.09em] text-mk-amberText">
                      Pending (Unpaid)
                    </p>
                    <Clock className="h-4 w-4 text-amber-600" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-mk-amberText tabular-nums">
                    ₹{inr(totals.pendingAmount)}
                  </p>
                  <p className="mt-1 text-xs text-mk-muted">
                    {totals.unpaidInvoices} unpaid invoice(s)
                  </p>
                </div>

                <div className="mk-card p-5 relative overflow-hidden">
                  <span className="absolute left-0 top-4 h-7 w-1 rounded-r-full bg-mk-navy" />
                  <div className="flex items-center justify-between">
                    <p className="mk-caption">Total Quantity</p>
                    <Package className="h-4 w-4 text-mk-navy" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-mk-navy tabular-nums">
                    {qtyFmt(totals.totalQuantity)}
                  </p>
                  <p className="mt-1 text-xs text-mk-muted">
                    Sub Total: ₹{inr(totals.subTotal)}
                  </p>
                </div>
              </div>

              {/* Monthly Chart + Top Buyers */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 mk-card p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <p className="mk-caption">Revenue Breakdown</p>
                      <h2 className="text-lg font-extrabold text-mk-navy">
                        Monthly Billing Overview
                      </h2>
                    </div>
                    {summary?.filters?.fyLabel && (
                      <span className="rounded-full bg-mk-light border border-mk-line px-3 py-1 text-xs font-bold text-mk-navy">
                        FY {summary.filters.fyLabel}
                      </span>
                    )}
                  </div>
                  <MonthlyChart data={summary?.monthly || []} />
                </div>

                <div className="lg:col-span-4 mk-card p-5 sm:p-6 flex flex-col">
                  <p className="mk-caption">Top Buyers</p>
                  <h2 className="text-lg font-extrabold text-mk-navy mb-4">
                    By Total Value
                  </h2>

                  {!(summary?.byBuyer || []).length ? (
                    <div className="flex-1 flex items-center justify-center text-sm text-mk-muted py-8">
                      No buyer data yet.
                    </div>
                  ) : (
                    <ul className="space-y-2.5 flex-1">
                      {summary.byBuyer.slice(0, 6).map((b, idx) => (
                        <li
                          key={b.buyer}
                          className="flex items-center justify-between gap-3 rounded-xl bg-mk-zebra border border-mk-line px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mk-light text-[11px] font-bold text-mk-navy">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-mk-navy truncate">
                                {b.buyer}
                              </p>
                              <p className="text-[11px] text-mk-muted">
                                {b.invoices} invoice(s)
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-extrabold text-mk-navy shrink-0 tabular-nums">
                            ₹{inr(b.totalAmount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Sub Admin notice banner */}
      {!isMainAdmin && (
        <div className="rounded-2xl bg-mk-light border border-mk-sky p-5 flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-white border border-mk-line flex items-center justify-center text-mk-blue shrink-0">
            <IndianRupee className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-mk-navy">
              Main Admin Controls Protected
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-mk-muted leading-relaxed">
              Revenue summaries, payment status updates, and owner PDF header settings are
              managed exclusively by the Main Admins (Hiren Patel &amp; Apoorva Patel). You
              can create, edit, preview, and download proforma invoices below.
            </p>
          </div>
        </div>
      )}

      {/* Recent Invoices */}
      <div className="mk-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <p className="mk-caption">Recent Activity</p>
            <h2 className="text-lg font-extrabold text-mk-navy">Latest Invoices</h2>
          </div>
          <Link
            to="/invoices"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-mk-blue hover:text-mk-navy transition"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading recent invoices..." />
        ) : recentInvoices.length === 0 ? (
          <div className="text-center py-10">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-mk-light text-mk-blue flex items-center justify-center">
              <FileText className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-mk-navy">No invoices yet</p>
            <p className="mt-1 text-xs text-mk-muted">
              Create your first M K IMPEX proforma invoice to get started.
            </p>
            <Link to="/invoices/new" className="mt-4 mk-btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Invoice
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-mk-line">
            {recentInvoices.map((inv) => {
              const isPaid = inv.paymentStatus === "paid";
              return (
                <Link
                  key={inv._id}
                  to={`/invoices/${inv._id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 hover:bg-mk-zebra -mx-3 px-3 rounded-xl transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-mk-light border border-mk-line text-mk-navy font-extrabold text-xs flex items-center justify-center shrink-0">
                      #{inv.invoiceNo}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-mk-navy truncate">
                        {inv.buyer?.name}
                      </p>
                      <p className="text-xs text-mk-muted">
                        Date: {dmy(inv.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-[52px] sm:pl-0">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                        isPaid
                          ? "bg-mk-greenBg text-mk-greenText"
                          : "bg-mk-amberBg text-mk-amberText"
                      }`}
                    >
                      {isPaid ? "Paid" : "Unpaid"}
                    </span>
                    <span className="text-sm font-extrabold text-mk-navy tabular-nums">
                      ₹{inr(inv.totalAmount)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
