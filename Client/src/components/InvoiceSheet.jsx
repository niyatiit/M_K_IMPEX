import {
  DEFAULT_ADMIN_DETAILS,
  DEVELOPER_INFO,
} from "../config/defaults";
import {
  amountInWords,
  applyRoundOff,
  dmy,
  inr,
  qtyFmt,
} from "../utils/format";

/**
 * Pixel-faithful reproduction of the attached M K IMPEX proforma invoice PDF.
 * Always displays Main Admin owner details.
 */
export default function InvoiceSheet({
  invoice,
  qrDataUrl,
  adminDetails = DEFAULT_ADMIN_DETAILS,
}) {
  if (!invoice) return null;

  const details = {
    ...DEFAULT_ADMIN_DETAILS,
    ...adminDetails,
    bank: { ...DEFAULT_ADMIN_DETAILS.bank, ...(adminDetails?.bank || {}) },
  };

  const buyer = invoice.buyer || {};
  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const subTotal = Number(invoice.subTotal) || 0;
  const gstRate = Number(invoice.gstRate ?? 18);
  const gstAmount = Number(invoice.gstAmount) || 0;
  const { roundOff, totalAmount: payable } = applyRoundOff(subTotal, gstAmount);
  const totalQuantity =
    invoice.totalQuantity ?? items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
  const totalBagCtn =
    invoice.totalBagCtn ?? items.reduce((sum, it) => sum + (Number(it.bagCtn) || 0), 0);

  const up = (s) => String(s || "").toUpperCase();

  const detailRows = [
    ["P I NO:-", invoice.piNo ? up(invoice.piNo) : "-"],
    ["Invoice Date", dmy(invoice.date)],
    ...(invoice.dispatchDate ? [["Dispatch Date", dmy(invoice.dispatchDate)]] : []),
    ["Payment Terms", invoice.paymentTerms || "-"],
    ["Delivery Terms", invoice.deliveryTerms || "-"],
    ["Destination", invoice.destination || "-"],
    ["P.O. No.", invoice.poNo || "-"],
    ["P.O. Date", invoice.poDate ? dmy(invoice.poDate) : "-"],
  ];

  const roundOffStyle =
    roundOff > 0
      ? { bg: "bg-[#ECFDF3]", text: "text-[#027A48]", label: `+ ${inr(roundOff)}` }
      : roundOff < 0
      ? { bg: "bg-[#FFF4E5]", text: "text-[#B54708]", label: `- ${inr(Math.abs(roundOff))}` }
      : { bg: "bg-[#F1F6FD]", text: "text-[#6B7280]", label: inr(0) };

  return (
    <div
      id="invoice-pdf-sheet"
      className="print-only-sheet relative mx-auto w-full max-w-[794px] bg-white rounded-2xl border border-mk-line shadow-sheet overflow-hidden text-[#1F2937]"
    >
      {/* Top thin gradient bar */}
      <div className="h-[7px] w-full mk-gradient" />

      {/* Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden"
      >
        <img
          src="/logo.png"
          alt=""
          className="w-[62%] max-w-[430px] opacity-[0.06] object-contain"
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 px-4 py-5 sm:px-9 sm:py-6 flex flex-col gap-3.5 sm:gap-4">
        {/* Header Gradient Banner (exactly like PDF screenshot) */}
        <div className="relative overflow-hidden rounded-xl mk-gradient py-4 sm:py-5 px-4 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -left-4 h-28 w-28 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 right-6 h-32 w-32 rounded-full bg-white/10"
          />
          <h1 className="relative text-xl sm:text-[28px] font-extrabold tracking-[0.04em] text-white leading-tight">
            {details.companyName}
          </h1>
        </div>

        {/* Address Line */}
        <p className="text-center text-[10px] sm:text-[11px] font-medium text-[#6B7280] leading-snug px-2">
          {details.address}
        </p>

        {/* 4-column Main Admin Info Bar (GSTIN / NAME / WEBSITE / E-MAIL) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2.5 pb-3 border-y border-[#E1E8F2]">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#1E73D8]">
              GSTIN / UIN
            </p>
            <p className="mt-0.5 text-[11px] sm:text-[11.5px] font-bold text-[#12306B] break-all">
              {details.gstin}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#1E73D8]">
              Name
            </p>
            <p className="mt-0.5 text-[11px] sm:text-[11.5px] font-bold text-[#12306B]">
              {details.ownerNames}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#1E73D8]">
              Website
            </p>
            <a
              href={details.website}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 block text-[11px] sm:text-[11.5px] font-bold text-[#1E73D8] hover:underline truncate"
            >
              {details.website}
            </a>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#1E73D8]">
              E-Mail
            </p>
            <a
              href={`mailto:${details.email}`}
              className="mt-0.5 block text-[11px] sm:text-[11.5px] font-bold text-[#12306B] hover:text-[#1E73D8] break-all"
            >
              {details.email}
            </a>
          </div>
        </div>

        {/* Billed To | Buyer + Invoice Details Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {/* Left: Buyer Card */}
          <div className="md:col-span-7 relative rounded-xl bg-[#F1F6FD]/95 border border-[#E1E8F2] p-4 overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute left-0 top-3.5 h-6 w-[4px] rounded-r-full bg-[#1E73D8]"
            />
            <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
              Billed To &nbsp;|&nbsp; Buyer
            </p>
            <p className="mt-1.5 text-sm sm:text-base font-extrabold text-[#12306B] tracking-tight">
              {up(buyer.name)}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#6B7280] leading-relaxed whitespace-pre-line">
              {up(buyer.address)}
            </p>

            <div className="mt-3 space-y-1.5 text-[11px]">
              <div className="grid grid-cols-12 gap-2">
                <span className="col-span-4 font-bold uppercase text-[#6B7280] text-[10px]">
                  GSTIN / UIN
                </span>
                <span className="col-span-8 font-bold text-[#1F2937] break-all">
                  {up(buyer.gstin) || "-"}
                </span>
              </div>
              <div className="grid grid-cols-12 gap-2">
                <span className="col-span-4 font-bold uppercase text-[#6B7280] text-[10px]">
                  State
                </span>
                <span className="col-span-8 font-bold text-[#1F2937]">
                  {up(buyer.state) || "-"}
                </span>
              </div>
              <div className="grid grid-cols-12 gap-2">
                <span className="col-span-4 font-bold uppercase text-[#6B7280] text-[10px]">
                  Mobile
                </span>
                <span className="col-span-8 font-bold text-[#1F2937]">
                  {buyer.mobile || "-"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Proforma Invoice Card */}
          <div className="md:col-span-5 relative rounded-xl bg-white/95 border border-[#E1E8F2] p-4 overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute left-0 top-3.5 h-6 w-[4px] rounded-r-full bg-[#1E73D8]"
            />
            <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
              PROFORMA INVOICE
            </p>
            <div className="mt-2.5 divide-y divide-[#E1E8F2]">
              {detailRows.map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 py-1.5 text-[11px]"
                >
                  <span className="text-[#6B7280] shrink-0">{label}</span>
                  <span className="font-bold text-[#1F2937] text-right break-words">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Items Table (scrollable horizontally on tiny screens, crisp full width on desktop/print) */}
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr className="bg-[#12306B] text-white text-[9.5px] font-bold uppercase tracking-[0.08em]">
                <th className="py-2.5 px-2 text-center rounded-l-lg w-10">#</th>
                <th className="py-2.5 px-3 text-left">Description of Goods</th>
                <th className="py-2.5 px-2 text-center w-20">HSN/SAC</th>
                <th className="py-2.5 px-2 text-center w-20">BAG/CTN</th>
                <th className="py-2.5 px-2 text-right w-16">Qty</th>
                <th className="py-2.5 px-2 text-right w-20">Rate</th>
                <th className="py-2.5 px-2 text-center w-14">Per</th>
                <th className="py-2.5 px-3 text-right rounded-r-lg w-28">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E8F2] border-b-2 border-[#12306B]">
              {items.map((it, idx) => (
                <tr
                  key={`${it.description}-${idx}`}
                  className={idx % 2 === 1 ? "bg-[#F7FAFE]/90" : "bg-white/75"}
                >
                  <td className="py-3 px-2 text-center align-top">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F1F6FD] text-[10.5px] font-bold text-[#12306B]">
                      {idx + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3 align-top">
                    <p className="text-xs font-extrabold text-[#12306B] leading-snug">
                      {it.description?.startsWith("CABLE TIE")
                        ? it.description
                        : `CABLE TIE ${it.description}`}
                    </p>
                    {it.note && (
                      <p className="mt-0.5 text-[11px] text-[#6B7280] leading-snug whitespace-pre-line">
                        {it.note}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-2 text-center align-top text-xs text-[#1F2937]">
                    {it.hsn || "392690"}
                  </td>
                  <td className="py-3 px-2 text-center align-top text-xs text-[#1F2937] tabular-nums">
                    {Number(it.bagCtn) > 0 || it.bagCtnLabel ? (
                      <div className="leading-tight">
                        {Number(it.bagCtn) > 0 && (
                          <p className="font-bold text-[#1F2937]">{qtyFmt(it.bagCtn)}</p>
                        )}
                        {it.bagCtnLabel && (
                          <p className="mt-0.5 text-[9.5px] font-semibold uppercase text-[#6B7280]">
                            {up(it.bagCtnLabel)}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#6B7280]">-</span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-right align-top text-xs text-[#1F2937] tabular-nums">
                    {qtyFmt(it.quantity)}
                  </td>
                  <td className="py-3 px-2 text-right align-top text-xs text-[#1F2937] tabular-nums">
                    {inr(it.rate)}
                  </td>
                  <td className="py-3 px-2 text-center align-top text-[11px] font-semibold text-[#1F2937]">
                    {it.per}
                  </td>
                  <td className="py-3 px-3 text-right align-top text-xs font-bold text-[#1F2937] tabular-nums">
                    {inr(it.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-start">
          {/* Left: Total Qty, Total BAG/CTN & Amount in Words */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F1F6FD]/95 border border-[#E1E8F2] px-4 py-3">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
                  Total Quantity
                </p>
                <p className="mt-0.5 text-lg sm:text-xl font-extrabold text-[#12306B] tabular-nums">
                  {qtyFmt(totalQuantity)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F1F6FD]/95 border border-[#E1E8F2] px-4 py-3">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
                  Total BAG / CTN
                </p>
                <p className="mt-0.5 text-lg sm:text-xl font-extrabold text-[#12306B] tabular-nums">
                  {qtyFmt(totalBagCtn)}
                </p>
              </div>
            </div>

            <div className="relative rounded-xl bg-[#F1F6FD]/95 border border-[#E1E8F2] px-4 py-3 overflow-hidden">
              <span
                aria-hidden="true"
                className="absolute left-0 top-3 h-5 w-[4px] rounded-r-full bg-[#1E73D8]"
              />
              <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
                Amount in Words
              </p>
              <p className="mt-1 text-xs sm:text-[13px] font-bold text-[#12306B] leading-snug">
                {amountInWords(payable)}
              </p>
            </div>
          </div>

          {/* Right: Sub Total / GST / Round Off / Total Amount */}
          <div className="md:col-span-5 flex flex-col gap-2">
            <div className="space-y-1.5 px-1.5 text-xs sm:text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Sub Total</span>
                <span className="font-bold text-[#1F2937] tabular-nums">
                  {inr(subTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">GST @{gstRate}%</span>
                <span className="font-bold text-[#1F2937] tabular-nums">
                  {inr(gstAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[#6B7280]">Round Off</span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${roundOffStyle.bg} ${roundOffStyle.text}`}
                >
                  {roundOffStyle.label}
                </span>
              </div>
            </div>

            <div className="mt-1 border-t border-[#E1E8F2] pt-2.5">
              <div className="rounded-xl mk-gradient px-4 py-3.5 text-white">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#BBD7F7]">
                  Total Amount
                </p>
                <p className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums">
                  Rs. {inr(payable)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Company Bank Details + Scan & Pay QR */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-7 relative rounded-xl bg-white/95 border border-[#E1E8F2] p-4 overflow-hidden">
            <span
              aria-hidden="true"
              className="absolute left-0 top-3.5 h-6 w-[4px] rounded-r-full bg-[#1E73D8]"
            />
            <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
              Company Bank Details
            </p>
            <div className="mt-2.5 space-y-1.5 text-[11px] sm:text-xs">
              {[
                ["Bank Name", details.bank.name],
                ["A/c No.", details.bank.account],
                ["Branch", details.bank.branch],
                ["IFSC Code", details.bank.ifsc],
                ["SWIFT Code", details.bank.swift],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-12 gap-2">
                  <span className="col-span-4 text-[#6B7280]">{label}</span>
                  <span className="col-span-8 font-bold text-[#1F2937] break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 rounded-xl bg-[#F1F6FD]/95 border border-[#E1E8F2] p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
                Scan &amp; Pay
              </p>
              <p className="mt-2.5 text-[10px] text-[#6B7280]">UPI ID</p>
              <p className="text-xs sm:text-[12.5px] font-extrabold text-[#12306B] break-all">
                {details.upiId}
              </p>
              <p className="mt-2 text-[10px] text-[#6B7280] leading-snug">
                Amount is already filled in the QR code.
              </p>
            </div>

            <div className="h-[104px] w-[104px] shrink-0 rounded-xl bg-white border border-[#E1E8F2] p-1.5 flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code for Rs. ${inr(payable)}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center text-[10px] text-[#6B7280] font-medium px-1">
                  QR loads on saved invoice
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Declaration */}
        <div className="border-t border-[#E1E8F2] pt-3">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#1E73D8]">
                Declaration
              </p>
              <p className="mt-1.5 text-[10.5px] sm:text-[11px] text-[#6B7280] leading-relaxed">
                {details.declaration}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-semibold text-[#6B7280]">E. &amp; O.E</p>
              <p className="mt-1 text-[10.5px] font-extrabold text-[#12306B] tracking-wide">
                {details.companyName}
              </p>
              <p className="text-[10px] font-semibold text-[#6B7280]">
                {details.ownerNames}
              </p>
            </div>
          </div>
        </div>

        {/* Terms & Conditions Red Card */}
        <div className="relative rounded-lg bg-[#FEF3F2] px-4 py-3 overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-[4px] bg-[#B42318]"
          />
          <p className="text-[9.5px] font-bold uppercase tracking-[0.09em] text-[#B42318]">
            T &amp; C
          </p>
          <p className="mt-1 text-[10.5px] sm:text-[11px] font-medium text-[#B42318] leading-relaxed">
            {details.terms}
          </p>
        </div>

        {/* Developer Footer Card (exact PDF style) */}
        <div className="mt-4 rounded-xl bg-[#10294F] px-4 py-3.5 sm:px-5 sm:py-4 text-white">
          <span className="inline-flex items-center rounded-full bg-[#0F3B45] px-2.5 py-0.5 text-[9.5px] font-bold text-[#22C55E]">
            {DEVELOPER_INFO.badge}
          </span>
          <p className="mt-2 text-sm sm:text-base font-bold leading-snug">
            {DEVELOPER_INFO.headline}
          </p>
          <p className="text-[10px] sm:text-[11px] text-[#B8C6DD]">
            {DEVELOPER_INFO.tagline}
          </p>
          <div className="mt-3 pt-2 border-t border-[#3B5381] flex items-center justify-between text-[11px]">
            <span className="font-bold text-white">{DEVELOPER_INFO.name}</span>
            <span className="text-[#8FB4E8]">{DEVELOPER_INFO.phone}</span>
          </div>
        </div>
      </div>

      {/* Bottom thin gradient bar */}
      <div className="h-[7px] w-full mk-gradient" />
    </div>
  );
}
