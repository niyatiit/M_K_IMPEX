import { useEffect, useRef, useState } from "react";
import { Building2, Loader2, Search } from "lucide-react";
import { api } from "../api/client";

export default function BuyerAutocomplete({ value, onChange, onSelect, placeholder }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);
  const skipNextFetch = useRef(false);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const q = (value || "").trim();
    if (skipNextFetch.current) {
      skipNextFetch.current = false;
      return;
    }
    if (q.length < 1) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api.searchBuyers(q);
        setSuggestions(data?.buyers || []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [value]);

  const handleSelect = (buyer) => {
    skipNextFetch.current = true;
    onSelect(buyer);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mk-muted" />
        <input
          type="text"
          className="mk-input pl-10 pr-9"
          placeholder={placeholder || "Type buyer name or GSTIN to auto-fill..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          required
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-mk-blue" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-40 mt-1.5 w-full max-h-64 overflow-y-auto rounded-xl border border-mk-line bg-white shadow-xl divide-y divide-mk-line/70">
          {suggestions.map((b) => (
            <li key={b._id || `${b.name}-${b.gstin}`}>
              <button
                type="button"
                onClick={() => handleSelect(b)}
                className="w-full text-left px-3.5 py-2.5 hover:bg-mk-light transition flex items-start gap-2.5"
              >
                <div className="mt-0.5 h-7 w-7 rounded-lg bg-mk-light text-mk-blue flex items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-mk-navy truncate">{b.name}</p>
                  <p className="text-xs text-mk-muted truncate">{b.address}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-medium text-mk-blue">
                    {b.gstin && <span>GSTIN: {b.gstin}</span>}
                    {b.state && <span className="text-mk-muted">{b.state}</span>}
                    {b.mobile && <span className="text-mk-muted">{b.mobile}</span>}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
