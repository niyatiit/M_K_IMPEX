import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  User,
  XCircle,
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

  // Sub-admin approval polling state
  const [pending, setPending] = useState(null); // { requestId, pollKey, expiresAt }
  const [approvalState, setApprovalState] = useState("pending"); // pending | approved | rejected | expired
  const [secondsLeft, setSecondsLeft] = useState(600);
  const pollRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  // Countdown timer for pending approval
  useEffect(() => {
    if (!pending || approvalState !== "pending") return;

    const updateTimer = () => {
      const ms = new Date(pending.expiresAt).getTime() - Date.now();
      const secs = Math.max(0, Math.floor(ms / 1000));
      setSecondsLeft(secs);
      if (secs === 0) {
        setApprovalState("expired");
      }
    };

    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [pending, approvalState]);

  // Poll live backend for Main Admin decision
  useEffect(() => {
    if (!pending || approvalState !== "pending") return;

    let cancelled = false;

    const check = async () => {
      try {
        const res = await api.requestStatus(pending.requestId, pending.pollKey);
        if (cancelled) return;

        if (res.status === "approved" && res.token && res.user) {
          setApprovalState("approved");
          persistSession(res.token, res.user);
          toast.success(`Approved by Main Admin. Welcome, ${res.user.name}!`);
          setTimeout(() => navigate(redirectTo, { replace: true }), 450);
        } else if (res.status === "rejected") {
          setApprovalState("rejected");
        } else if (res.status === "expired") {
          setApprovalState("expired");
        }
      } catch {
        // Keep polling on transient network blips
      }
    };

    pollRef.current = setInterval(check, 3000);
    return () => {
      cancelled = true;
      clearInterval(pollRef.current);
    };
  }, [pending, approvalState, persistSession, navigate, redirectTo, toast]);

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

      if (res.status === "pending" && res.requestId && res.pollKey) {
        setPending({
          requestId: res.requestId,
          pollKey: res.pollKey,
          expiresAt: res.expiresAt,
        });
        setApprovalState("pending");
        toast.info("Approval request sent to Main Admin email.");
        return;
      }

      setError(res?.message || "Unexpected login response.");
    } catch (err) {
      if (err?.status === 401) {
        setError(
          `${err?.message || "Invalid username or password"}. Make sure you enter your username (e.g. "office" or "hiren"), not your email address, and double-check the password.`
        );
      } else {
        setError(err?.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetToLogin = () => {
    setPending(null);
    setApprovalState("pending");
    setError("");
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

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

          <div className="relative mt-8 space-y-2.5 pt-5 border-t border-white/20 text-xs text-blue-100">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-mk-sky shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Main Admin</strong> signs in directly with full dashboard &amp; payment access.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-mk-sky shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Sub Admin</strong> requires Main Admin email approval on every login.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form / Approval Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {!pending ? (
            <>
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
                      placeholder="e.g. office or hiren"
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
            </>
          ) : (
            <div className="text-center py-4">
              {approvalState === "pending" && (
                <>
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-mk-light border border-mk-sky flex items-center justify-center">
                    <Loader2 className="h-8 w-8 text-mk-blue animate-spin" />
                  </div>
                  <p className="mt-5 mk-caption">Main Admin Approval Required</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-mk-navy">
                    Waiting for Approval
                  </h2>
                  <p className="mt-2 text-sm text-mk-muted max-w-sm mx-auto leading-relaxed">
                    An approval request has been emailed to the Main Admin. Once
                    approved, you will be signed in automatically.
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-mk-light border border-mk-line px-4 py-2 text-sm font-bold text-mk-navy tabular-nums">
                    <Clock className="h-4 w-4 text-mk-blue" />
                    Expires in {mm}:{ss}
                  </div>
                  <p className="mt-3 text-xs text-mk-muted">
                    Checking approval status automatically every 3 seconds...
                  </p>
                  <button
                    type="button"
                    onClick={resetToLogin}
                    className="mt-6 mk-btn-secondary"
                  >
                    Cancel &amp; Back to Login
                  </button>
                </>
              )}

              {approvalState === "approved" && (
                <>
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-mk-greenBg border border-emerald-200 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-mk-greenText" />
                  </div>
                  <h2 className="mt-5 text-2xl font-extrabold text-mk-navy">
                    Login Approved!
                  </h2>
                  <p className="mt-2 text-sm text-mk-muted">
                    Redirecting you to the portal...
                  </p>
                </>
              )}

              {approvalState === "rejected" && (
                <>
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-mk-redBg border border-red-200 flex items-center justify-center">
                    <XCircle className="h-8 w-8 text-mk-red" />
                  </div>
                  <h2 className="mt-5 text-2xl font-extrabold text-mk-navy">
                    Request Rejected
                  </h2>
                  <p className="mt-2 text-sm text-mk-muted max-w-sm mx-auto">
                    The Main Admin rejected this login request. Please contact the Main
                    Admin if you need access.
                  </p>
                  <button
                    type="button"
                    onClick={resetToLogin}
                    className="mt-6 mk-btn-primary"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </button>
                </>
              )}

              {approvalState === "expired" && (
                <>
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-mk-amberBg border border-amber-200 flex items-center justify-center">
                    <Clock className="h-8 w-8 text-mk-amberText" />
                  </div>
                  <h2 className="mt-5 text-2xl font-extrabold text-mk-navy">
                    Approval Expired
                  </h2>
                  <p className="mt-2 text-sm text-mk-muted max-w-sm mx-auto">
                    This login approval request expired before the Main Admin responded.
                    Please submit a new login request.
                  </p>
                  <button
                    type="button"
                    onClick={resetToLogin}
                    className="mt-6 mk-btn-primary"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Request New Login
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
