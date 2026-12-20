import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FileText,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, isMainAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-mk-light text-mk-navy"
        : "text-mk-muted hover:text-mk-navy hover:bg-mk-zebra"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition min-h-[44px] ${
      isActive
        ? "bg-mk-light text-mk-navy"
        : "text-mk-text hover:bg-mk-zebra"
    }`;

  return (
    <header className="no-print sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-mk-line">
      {/* Top gradient accent bar matching PDF */}
      <div className="h-1.5 w-full mk-gradient" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 min-w-0 group"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mk-light border border-mk-line p-1 transition group-hover:border-mk-sky">
              <img
                src="/logo.png"
                alt="M K IMPEX logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-wide text-mk-navy leading-tight truncate">
                M K IMPEX
              </p>
              <p className="text-[11px] font-medium text-mk-muted leading-tight truncate">
                Proforma Invoice Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              <Info className="h-4 w-4" />
              About
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>
                <NavLink to="/invoices" end className={navLinkClass}>
                  <FileText className="h-4 w-4" />
                  Invoices
                </NavLink>
                <NavLink to="/invoices/new" className={navLinkClass}>
                  <PlusCircle className="h-4 w-4" />
                  New Invoice
                </NavLink>
              </>
            )}
          </nav>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 rounded-xl bg-mk-light border border-mk-line px-3 py-1.5">
                  {isMainAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-mk-blue shrink-0" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-amber-600 shrink-0" />
                  )}
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-mk-navy">{user?.name}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-mk-muted">
                      {isMainAdmin ? "Main Admin" : "Sub Admin"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-mk-line bg-white px-3.5 py-2 text-sm font-semibold text-mk-muted hover:text-mk-red hover:border-red-200 hover:bg-mk-redBg transition"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="mk-btn-primary">
                <LogIn className="h-4 w-4" />
                Admin Login
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center rounded-xl border border-mk-line bg-white h-11 w-11 text-mk-navy hover:bg-mk-light transition"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-mk-line bg-white px-4 py-4 shadow-lg">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end onClick={() => setOpen(false)} className={mobileLinkClass}>
              <Info className="h-4 w-4 text-mk-blue" />
              About M K IMPEX
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <LayoutDashboard className="h-4 w-4 text-mk-blue" />
                  Dashboard
                </NavLink>
                <NavLink
                  to="/invoices"
                  end
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <FileText className="h-4 w-4 text-mk-blue" />
                  All Invoices
                </NavLink>
                <NavLink
                  to="/invoices/new"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <PlusCircle className="h-4 w-4 text-mk-blue" />
                  Create New Invoice
                </NavLink>

                <div className="mt-2 pt-3 border-t border-mk-line flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-mk-light border border-mk-line flex items-center justify-center shrink-0">
                      {isMainAdmin ? (
                        <ShieldCheck className="h-4 w-4 text-mk-blue" />
                      ) : (
                        <UserCheck className="h-4 w-4 text-amber-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-mk-navy truncate">{user?.name}</p>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-mk-muted">
                        {isMainAdmin ? "Main Admin" : "Sub Admin"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-mk-redBg px-3.5 py-2.5 text-sm font-semibold text-mk-red shrink-0 min-h-[44px]"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-2 pt-3 border-t border-mk-line">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="mk-btn-primary w-full"
                >
                  <LogIn className="h-4 w-4" />
                  Admin Login
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
