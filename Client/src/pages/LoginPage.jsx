import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  User,
} from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function LoginPage() {
  const { isAuthenticated, persistSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.login(username.trim(), password);

      if (res.status === "success" && res.token && res.user) {
        persistSession(res.token, res.user);
        toast.success(`Welcome back, ${res.user.name}!`);
        navigate(redirectTo, { replace: true });
        return;
      }

      setError(res?.message || "Unexpected login response.");
    } catch (err) {
      if (err?.status === 401) {
        setError(
          `${err?.message || "Invalid username or password"}. Make sure you enter your username (e.g. "hiren" or "apoorva"), not your email address, and double-check the password.`
        );
      } else {
        setError(err?.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-mk-muted hover:text-mk-navy transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to About Page
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white border border-mk-line shadow-sheet">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 relative mk-gradient p-7 sm:p-9 text-white flex flex-col justify-between overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-white/10"
          />

          <div className="relative">
            <div className="h-14 w-14 rounded-2xl bg-white/95 p-2 flex items-center justify-center shadow-md">
              <img
                src="/logo.png"
                alt="M K IMPEX logo"
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              M K IMPEX
            </h1>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-mk-sky">
              Authorized Admin Portal
            </p>
            <p className="mt-4 text-sm text-blue-100 leading-relaxed">
              Manage proforma invoices, buyer records, UPI QR payment codes, and
              branded A4 PDFs directly connected to the live cloud server.
            </p>
          </div>

          <div className="relative mt-8 pt-5 border-t border-white/20 text-xs text-blue-100">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-mk-sky shrink-0 mt-0.5" />
              <p>
                Restricted exclusively to the 2{" "}
                <strong className="text-white">Main Admins</strong> (Hiren Patel &amp; Apoorva Patel) with full dashboard &amp; payment access.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <p className="mk-caption">Sign In</p>
          <h2 className="mt-1 text-2xl font-extrabold text-mk-navy">
            Admin Login
          </h2>
          <p className="mt-1 text-sm text-mk-muted">
            Enter your username and password to continue.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-mk-redBg px-4 py-3 text-sm text-mk-red"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="font-medium leading-snug">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="mk-label">
                Username (not email)
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mk-muted" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="mk-input pl-10"
                  placeholder="e.g. hiren or apoorva"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mk-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-mk-muted" />
                <input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="mk-input pl-10 pr-11"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-mk-muted hover:text-mk-navy rounded-lg"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mk-btn-primary w-full mt-2 min-h-[48px] text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-mk-muted text-center">
            Connected securely to{" "}
            <span className="font-semibold text-mk-navy">
              m-k-impex.onrender.com
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
