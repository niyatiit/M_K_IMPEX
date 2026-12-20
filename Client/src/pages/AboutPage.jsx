import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileDown,
  Globe,
  LogIn,
  Mail,
  MapPin,
  Package,
  Phone,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import {
  DEFAULT_ADMIN_DETAILS,
  DEFAULT_FORM_META,
} from "../config/defaults";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Main Admin Approval Security",
    desc: "Direct access for Main Admins. Every Sub Admin login sends an instant approval email with Approve / Reject links to the Main Admin.",
  },
  {
    icon: Calculator,
    title: "Auto GST & Round-Off Engine",
    desc: "Automatically calculates line totals, subtotal, 18% GST, smart paise round-off, and Indian currency amount in words.",
  },
  {
    icon: QrCode,
    title: "Dynamic UPI QR Payments",
    desc: "Every generated proforma invoice embeds a live UPI QR code pre-filled with the exact payable rupee amount.",
  },
  {
    icon: FileDown,
    title: "A4 Branded PDF Format",
    desc: "Generate clean, print-ready M K IMPEX proforma invoices complete with company watermark, bank details, and T&C.",
  },
  {
    icon: Users,
    title: "Smart Buyer Auto-Suggest",
    desc: "Saved buyers are suggested instantly while typing name or GSTIN, eliminating repetitive manual data entry.",
  },
  {
    icon: Smartphone,
    title: "Mobile-First Responsive UI",
    desc: "Create, preview, edit, share, and download invoices smoothly on phones, tablets, and desktop screens.",
  },
];

const WORKFLOW = [
  {
    step: "01",
    title: "Authorized Admin Login",
    desc: "Main Admins sign in directly. Sub Admin logins wait for real-time approval sent to the Main Admin's email.",
  },
  {
    step: "02",
    title: "Build Proforma Invoice",
    desc: "Pick saved buyer details or enter new GSTIN, select cable tie sizes (2.5mm, 3.6mm, 4.8mm), quantities, and rates.",
  },
  {
    step: "03",
    title: "Instant QR & Branded PDF",
    desc: "Review the exact A4 invoice preview with Main Admin details, scan-to-pay UPI QR, and download or print immediately.",
  },
];

export default function AboutPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden mk-gradient text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-white/10"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-mk-sky">
                <Sparkles className="h-3.5 w-3.5" />
                Official M K IMPEX Billing &amp; Proforma Portal
              </div>

              <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Smart Proforma Invoicing for{" "}
                <span className="text-mk-sky">M K IMPEX</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl">
                Built for Ahmedabad&apos;s trusted cable tie supplier, this web platform
                streamlines proforma invoice creation, GST @18% calculations, dynamic UPI
                QR code payments, and branded A4 PDF generation—protected by Main Admin
                approval.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-mk-navy shadow-lg hover:bg-mk-light transition min-h-[48px]"
                    >
                      Open Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/invoices/new"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition min-h-[48px]"
                    >
                      Create Invoice
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-mk-navy shadow-lg hover:bg-mk-light transition min-h-[48px]"
                    >
                      <LogIn className="h-4 w-4" />
                      Admin Login
                    </Link>
                    <a
                      href="#features"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20 transition min-h-[48px]"
                    >
                      Explore What&apos;s Inside
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </>
                )}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 max-w-md pt-6 border-t border-white/20">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold">12</p>
                  <p className="text-[11px] sm:text-xs text-mk-sky font-medium">
                    Cable Tie Sizes
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold">18%</p>
                  <p className="text-[11px] sm:text-xs text-mk-sky font-medium">
                    Auto GST Billing
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold">UPI</p>
                  <p className="text-[11px] sm:text-xs text-mk-sky font-medium">
                    Pre-Filled QR
                  </p>
                </div>
              </div>
            </div>

            {/* Mini PDF Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white text-mk-text shadow-2xl border border-white/30 overflow-hidden max-w-md mx-auto">
                <div className="h-1.5 w-full mk-gradient" />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="rounded-lg mk-gradient py-3 px-4 text-center text-white font-extrabold tracking-[0.14em] text-sm">
                    M K IMPEX
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-mk-line pb-2.5">
                    <div>
                      <p className="font-bold text-mk-blue uppercase">GSTIN / UIN</p>
                      <p className="font-bold text-mk-navy mt-0.5 truncate">
                        {DEFAULT_ADMIN_DETAILS.gstin}
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-mk-blue uppercase">Main Admins</p>
                      <p className="font-bold text-mk-navy mt-0.5 truncate">
                        Hiren &amp; Apoorva Patel
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-mk-light border border-mk-line p-3 space-y-1.5">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-mk-blue">
                      Sample Line Items
                    </p>
                    <div className="flex justify-between text-[11px] font-semibold text-mk-navy">
                      <span>CABLE TIE 100 X 2.5</span>
                      <span>₹7,380.00</span>
                    </div>
                    <div className="flex justify-between text-[11px] font-semibold text-mk-navy">
                      <span>CABLE TIE 200 X 3.6</span>
                      <span>₹9,156.00</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="text-[11px] text-mk-muted space-y-0.5">
                      <p>Sub Total: ₹16,536.00</p>
                      <p>GST @18%: ₹2,976.48</p>
                      <p className="text-mk-amberText font-semibold">Round Off: - 0.48</p>
                    </div>
                    <div className="rounded-xl mk-gradient px-3.5 py-2.5 text-right text-white shrink-0">
                      <p className="text-[8px] font-bold uppercase text-mk-sky">
                        Total Amount
                      </p>
                      <p className="text-sm font-extrabold">Rs. 19,512.00</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-mk-redBg px-3 py-2 border-l-4 border-mk-red text-[10px] font-medium text-mk-red">
                    Includes bank details, pre-filled UPI QR, declaration &amp; T&amp;C automatically.
                  </div>
                </div>
                <div className="h-1.5 w-full mk-gradient" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Company */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="mk-card p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="h-24 w-24 rounded-2xl bg-mk-light border border-mk-line p-3 flex items-center justify-center shadow-sm">
                <img
                  src="/logo.png"
                  alt="M K IMPEX logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-mk-navy">
                About {DEFAULT_ADMIN_DETAILS.companyName}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-mk-blue">
                Odhav, Ahmedabad · Gujarat, India
              </p>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="text-sm sm:text-base text-mk-muted leading-relaxed">
                <strong className="text-mk-navy">M K IMPEX</strong> supplies precision
                nylon cable ties in multiple industrial grades and sizes. This dedicated
                digital portal is built exclusively for our authorized administrators to
                generate accurate, standardized proforma invoices quickly from any phone or
                desktop computer.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  "Owner / Main Admin verified invoice headers",
                  "HSN 392690 & PO reference standardized",
                  "Supports both PKT and KG unit billing",
                  "Instant Union Bank details & UPI QR embedded",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl bg-mk-light border border-mk-line px-3.5 py-2.5"
                  >
                    <CheckCircle2 className="h-4 w-4 text-mk-blue shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-medium text-mk-navy">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Range */}
      <section id="products" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16">
        <div className="text-center max-w-2xl mx-auto">
          <p className="mk-caption">Product Catalogue</p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-mk-navy">
            Available Cable Tie Sizes
          </h2>
          <p className="mt-2 text-sm text-mk-muted">
            Standard HSN Code <span className="font-bold text-mk-navy">{DEFAULT_FORM_META.hsn}</span> · Available in PKT &amp; KG units with optional custom notes per line item.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEFAULT_FORM_META.cableTieGroups.map((grp) => (
            <div
              key={grp.group}
              className="mk-card p-5 sm:p-6 flex flex-col hover:border-mk-sky transition"
            >
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-mk-line">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl mk-gradient text-white flex items-center justify-center shrink-0">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-mk-blue">
                      Width Series
                    </p>
                    <h3 className="text-lg font-extrabold text-mk-navy">
                      {grp.group}
                    </h3>
                  </div>
                </div>
                <span className="rounded-full bg-mk-light px-2.5 py-1 text-[11px] font-bold text-mk-navy">
                  {grp.sizes.length} sizes
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {grp.sizes.map((size) => (
                  <span
                    key={size}
                    className="inline-flex items-center rounded-lg bg-mk-zebra border border-mk-line px-3 py-1.5 text-xs font-bold text-mk-navy"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white border-y border-mk-line py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="mk-caption">What This Website Does</p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-mk-navy">
              Built for Fast, Accurate Invoicing
            </h2>
            <p className="mt-2 text-sm text-mk-muted">
              Every detail—from role-based security to the final PDF format—is designed for M K IMPEX&apos;s daily workflow.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl bg-mk-zebra border border-mk-line p-5 sm:p-6 hover:bg-white hover:border-mk-sky hover:shadow-card transition"
                >
                  <div className="h-11 w-11 rounded-xl bg-mk-light border border-mk-line text-mk-blue flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-mk-navy">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-mk-muted leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto">
          <p className="mk-caption">Simple 3-Step Flow</p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-mk-navy">
            How MK Invoice Works
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {WORKFLOW.map((w) => (
            <div
              key={w.step}
              className="relative mk-card p-6 overflow-hidden"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl mk-gradient text-xs font-extrabold text-white">
                {w.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-mk-navy">{w.title}</h3>
              <p className="mt-1.5 text-sm text-mk-muted leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact + Login CTA Card */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl mk-gradient p-6 sm:p-10 text-white shadow-sheet">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-mk-sky">
                Authorized Access &amp; Inquiries
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Connect with M K IMPEX Main Admins
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-100">
                <a
                  href="tel:+919638512828"
                  className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 hover:bg-white/20 transition"
                >
                  <Phone className="h-4 w-4 text-mk-sky shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">Hiren Patel</p>
                    <p className="text-xs">+91 96385 12828</p>
                  </div>
                </a>
                <a
                  href="tel:+919537701102"
                  className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 hover:bg-white/20 transition"
                >
                  <Phone className="h-4 w-4 text-mk-sky shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">Apoorva Patel</p>
                    <p className="text-xs">+91 95377 01102</p>
                  </div>
                </a>
                <a
                  href={`mailto:${DEFAULT_ADMIN_DETAILS.email}`}
                  className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 hover:bg-white/20 transition"
                >
                  <Mail className="h-4 w-4 text-mk-sky shrink-0" />
                  <span className="text-xs truncate">{DEFAULT_ADMIN_DETAILS.email}</span>
                </a>
                <a
                  href={DEFAULT_ADMIN_DETAILS.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 hover:bg-white/20 transition"
                >
                  <Globe className="h-4 w-4 text-mk-sky shrink-0" />
                  <span className="text-xs">{DEFAULT_ADMIN_DETAILS.websiteLabel}</span>
                </a>
              </div>
              <div className="flex items-start gap-2 text-xs text-blue-100/90 pt-1">
                <MapPin className="h-4 w-4 text-mk-sky shrink-0 mt-0.5" />
                <span>{DEFAULT_ADMIN_DETAILS.address}</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-stretch sm:items-start lg:items-end gap-3">
              <div className="rounded-2xl bg-white/10 border border-white/20 p-5 w-full lg:max-w-sm">
                <p className="text-sm font-bold text-white">
                  Authorized Administrator?
                </p>
                <p className="mt-1 text-xs text-blue-100 leading-relaxed">
                  Sign in to generate, edit, preview, and download official M K IMPEX proforma invoices.
                </p>
                <Link
                  to={isAuthenticated ? "/dashboard" : "/login"}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-mk-navy shadow hover:bg-mk-light transition min-h-[46px]"
                >
                  {isAuthenticated ? (
                    <>
                      Go to Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      Login to Portal
                    </>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
