import { Link } from "react-router-dom";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { DEFAULT_ADMIN_DETAILS, DEVELOPER_INFO } from "../config/defaults";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="no-print mt-12 border-t border-mk-line bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
          {/* Company Info */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-mk-light border border-mk-line p-1.5 flex items-center justify-center shrink-0">
                <img
                  src="/logo.png"
                  alt="M K IMPEX logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-wide text-mk-navy">
                  {DEFAULT_ADMIN_DETAILS.companyName}
                </h3>
                <p className="text-xs font-medium text-mk-muted">
                  Quality Cable Ties &amp; Industrial Solutions
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-mk-muted leading-relaxed max-w-md">
              Trusted supplier of industrial cable ties across Gujarat and India. This
              portal powers secure, GST-compliant proforma invoicing with dynamic UPI QR
              payments and instant PDF generation.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-lg bg-mk-light border border-mk-line px-2.5 py-1 text-[11px] font-semibold text-mk-navy">
                GSTIN: {DEFAULT_ADMIN_DETAILS.gstin}
              </span>
              <span className="inline-flex items-center rounded-lg bg-mk-light border border-mk-line px-2.5 py-1 text-[11px] font-semibold text-mk-navy">
                IEC: {DEFAULT_ADMIN_DETAILS.iecNo}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <p className="mk-caption mb-3">Quick Links</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-mk-muted hover:text-mk-navy font-medium transition">
                  About Us
                </Link>
              </li>
              <li>
                <a
                  href="/#products"
                  className="text-mk-muted hover:text-mk-navy font-medium transition"
                >
                  Cable Tie Sizes
                </a>
              </li>
              <li>
                <a
                  href="/#features"
                  className="text-mk-muted hover:text-mk-navy font-medium transition"
                >
                  System Features
                </a>
              </li>
              {isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/dashboard"
                      className="text-mk-muted hover:text-mk-navy font-medium transition"
                    >
                      Admin Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/invoices"
                      className="text-mk-muted hover:text-mk-navy font-medium transition"
                    >
                      Invoices
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link
                    to="/login"
                    className="text-mk-blue hover:text-mk-navy font-semibold transition"
                  >
                    Admin Login →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Main Admin Contact */}
          <div className="md:col-span-4">
            <p className="mk-caption mb-3">Main Admin Contacts</p>
            <div className="space-y-2.5 text-sm text-mk-muted">
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-mk-blue shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-mk-text font-medium">
                    Hiren Patel:{" "}
                    <a href="tel:+919638512828" className="hover:text-mk-blue transition">
                      +91 96385 12828
                    </a>
                  </p>
                  <p className="text-mk-text font-medium">
                    Apoorva Patel:{" "}
                    <a href="tel:+919537701102" className="hover:text-mk-blue transition">
                      +91 95377 01102
                    </a>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-mk-blue shrink-0" />
                <a
                  href={`mailto:${DEFAULT_ADMIN_DETAILS.email}`}
                  className="hover:text-mk-blue transition truncate"
                >
                  {DEFAULT_ADMIN_DETAILS.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 text-mk-blue shrink-0" />
                <a
                  href={DEFAULT_ADMIN_DETAILS.website}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-mk-blue transition"
                >
                  {DEFAULT_ADMIN_DETAILS.websiteLabel}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-mk-blue shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">{DEFAULT_ADMIN_DETAILS.address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Signature PDF Developer Card Footer */}
        <div className="rounded-2xl bg-mk-dark px-5 py-4 sm:px-7 sm:py-5 text-white shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#0F3B45] px-3 py-1 text-[11px] font-bold text-[#22C55E]">
                {DEVELOPER_INFO.badge}
              </span>
              <h4 className="mt-2 text-base sm:text-lg font-bold tracking-tight text-white">
                {DEVELOPER_INFO.headline}
              </h4>
              <p className="text-xs text-[#B8C6DD] mt-0.5">{DEVELOPER_INFO.tagline}</p>
            </div>
            <p className="text-[11px] text-[#8FB4E8] sm:text-right">
              &copy; {new Date().getFullYear()} {DEFAULT_ADMIN_DETAILS.companyName}. All rights reserved.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#3B5381] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-bold text-white">{DEVELOPER_INFO.name}</span>
            <a
              href={`tel:${DEVELOPER_INFO.phone.replace(/\s+/g, "")}`}
              className="font-medium text-[#8FB4E8] hover:text-white transition"
            >
              {DEVELOPER_INFO.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Bottom gradient strip matching PDF */}
      <div className="h-1.5 w-full mk-gradient" />
    </footer>
  );
}
