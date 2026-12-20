import { MONTH_SHORT } from "../config/defaults";
import { inrWhole } from "../utils/format";

export default function MonthlyChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-mk-muted">
        No monthly invoice data for the selected filters.
      </div>
    );
  }

  const maxTotal = Math.max(...data.map((d) => Number(d.totalAmount) || 0), 1);

  return (
    <div className="overflow-x-auto pb-2 -mx-1 px-1">
      <div className="min-w-[520px]">
        <div className="flex items-end gap-2 sm:gap-3 h-52 pt-6 px-1">
          {data.map((m) => {
            const total = Number(m.totalAmount) || 0;
            const received = Number(m.receivedAmount) || 0;
            const totalPct = total > 0 ? Math.max((total / maxTotal) * 100, 5) : 0;
            const receivedPct = total > 0 ? Math.min((received / total) * 100, 100) : 0;
            const label = `${MONTH_SHORT[m.month] || m.month}`;

            return (
              <div
                key={`${m.year}-${m.month}`}
                className="flex-1 flex flex-col items-center h-full justify-end group min-w-[34px]"
              >
                {/* Hover tooltip */}
                <div className="mb-1 opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap rounded-lg bg-mk-navy px-2 py-1 text-[10px] font-semibold text-white shadow-lg">
                  ₹{inrWhole(total)}
                </div>

                {/* Bar container */}
                <div className="relative w-full max-w-[34px] h-full flex items-end justify-center bg-mk-light/70 rounded-t-lg overflow-hidden">
                  {total > 0 && (
                    <div
                      style={{ height: `${totalPct}%` }}
                      className="relative w-full rounded-t-lg bg-mk-sky transition-all duration-300 group-hover:brightness-95"
                      title={`${label} ${m.year}: Total ₹${inrWhole(total)} | Received ₹${inrWhole(received)}`}
                    >
                      {received > 0 && (
                        <div
                          style={{ height: `${receivedPct}%` }}
                          className="absolute bottom-0 left-0 right-0 rounded-t-sm mk-gradient transition-all duration-300"
                        />
                      )}
                    </div>
                  )}
                </div>

                <span className="mt-2 text-[11px] font-semibold text-mk-muted">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-4 text-xs text-mk-muted px-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm mk-gradient" />
            Received (Paid)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-mk-sky" />
            Pending (Total Billed)
          </span>
        </div>
      </div>
    </div>
  );
}
