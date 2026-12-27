'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

type AuthMode = 'login' | 'forgot';

export default function AdminSecretLogin({ adminSecret }: { adminSecret: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');

  // Shared Identifier
  const [identifier, setIdentifier] = useState('');

  // Login State
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpStep, setOtpStep] = useState(false);

  // Forgot / Reset Password State
  const [resetStep, setResetStep] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Status State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const switchToForgot = () => {
    setMode('forgot');
    setResetStep(false);
    setResetToken('');
    setResetOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setInfo('');
  };

  const switchToLogin = (successMessage = '') => {
    setMode('login');
    setOtpStep(false);
    setOtp('');
    setOtpToken('');
    setPassword('');
    setError('');
    setInfo(successMessage);
  };

  // Existing Super Admin Login + Brevo OTP Flow
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (!otpStep) {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-portal-secret': adminSecret,
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
            loginPortal: 'SUPER_ADMIN',
            adminSecret,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Authentication failed');
          setLoading(false);
          return;
        }

        if (data.otpToken) {
          setOtpToken(data.otpToken);
          setOtpStep(true);
          setInfo(data.message || 'Verification OTP sent to your registered admin email.');
          setLoading(false);
          return;
        }

        router.push('/');
        router.refresh();
        return;
      }

      const verifyRes = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          otpToken,
          otp: otp.trim(),
        }),
      });

      const verifyData = await verifyRes.json();

      if (!verifyRes.ok) {
        setError(verifyData.error || 'Invalid or expired OTP');
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Network error while contacting authentication server');
      setLoading(false);
    }
  };

  // Step 1 of Forgot Password: Send Brevo Reset OTP
  const requestResetOtp = async () => {
    setError('');
    setInfo('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin-forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-portal-secret': adminSecret,
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          adminSecret,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Could not send reset OTP');
        setLoading(false);
        return;
      }

      setResetToken(data.resetToken);
      setResetStep(true);
      setResendTimer(60);
      setInfo(data.message || 'Reset OTP sent to your registered admin email.');
      setLoading(false);
    } catch {
      setError('Network error while requesting reset OTP');
      setLoading(false);
    }
  };

  // Step 2 of Forgot Password: Verify OTP & Set New Password
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!resetStep) {
      await requestResetOtp();
      return;
    }

    if (newPassword.length < 12) {
      setError('New password must be at least 12 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/admin-reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-portal-secret': adminSecret,
        },
        body: JSON.stringify({
          resetToken,
          otp: resetOtp.trim(),
          newPassword,
          adminSecret,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to reset password');
        setLoading(false);
        return;
      }

      setLoading(false);
      switchToLogin(data.message || 'Password reset successful! Sign in with your new password.');
    } catch {
      setError('Network error while resetting password');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b18] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-sky-500/25 bg-[#0c1428] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0a1d4e] via-[#13358a] to-[#0369a1] p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              {mode === 'login' ? (
                <ShieldCheck className="w-6 h-6 text-sky-200" />
              ) : (
                <RotateCcw className="w-6 h-6 text-sky-200" />
              )}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-sky-200">
                {mode === 'login' ? 'Restricted HQ Access' : 'HQ Password Recovery'}
              </div>
              <h1 className="text-lg font-extrabold text-white">
                {mode === 'login' ? 'MJ Pay Super Admin' : 'Reset Super Admin Password'}
              </h1>
            </div>
          </div>
        </div>

        {/* LOGIN MODE */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{info}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                Super Admin ID / Email
              </label>
              <input
                required
                autoComplete="username"
                disabled={otpStep}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="ADM001"
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-400">Password</label>
                {!otpStep && (
                  <button
                    type="button"
                    onClick={switchToForgot}
                    className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={otpStep}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter 12+ character password"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {otpStep && (
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-sky-400" /> Email Verification OTP
                </label>
                <input
                  required
                  autoFocus
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-sky-500/40 bg-slate-950/80 px-3.5 py-2.5 text-sm font-mono tracking-[0.25em] text-center text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30 disabled:opacity-50 transition"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Verifying...' : otpStep ? 'Verify OTP & Enter HQ' : 'Send Admin OTP'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            {otpStep && (
              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setOtp('');
                  setOtpToken('');
                  setError('');
                  setInfo('');
                }}
                className="w-full text-xs text-slate-400 hover:text-sky-400 transition"
              >
                ← Change credentials / Resend OTP
              </button>
            )}

            <p className="text-[11px] text-center text-slate-500 pt-1">
              Only authorized <span className="text-slate-300 font-semibold">SUPER_ADMIN</span>{' '}
              accounts are permitted on this endpoint. All attempts are logged.
            </p>
          </form>
        ) : (
          /* FORGOT / RESET PASSWORD MODE */
          <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-300">
                {info}
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                Super Admin ID / Registered Email
              </label>
              <input
                required
                disabled={resetStep}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="ADM001 or admin email"
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none disabled:opacity-60"
              />
            </div>

            {resetStep && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-sky-400" /> 6-Digit Email OTP
                    </label>
                    <button
                      type="button"
                      disabled={resendTimer > 0 || loading}
                      onClick={requestResetOtp}
                      className="text-xs font-semibold text-sky-400 hover:text-sky-300 disabled:text-slate-500 transition"
                    >
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                    </button>
                  </div>
                  <input
                    required
                    autoFocus
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full rounded-xl border border-sky-500/40 bg-slate-950/80 px-3.5 py-2.5 text-sm font-mono tracking-[0.25em] text-center text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                    New Password (min 12 characters)
                  </label>
                  <div className="relative">
                    <input
                      required
                      minLength={12}
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Create a strong 12+ char password"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      required
                      minLength={12}
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/70 pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30 disabled:opacity-50 transition"
            >
              <RotateCcw className="w-4 h-4" />
              {loading
                ? 'Processing...'
                : resetStep
                ? 'Verify OTP & Update Password'
                : 'Send Reset OTP to Email'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => switchToLogin()}
              className="w-full text-xs text-slate-400 hover:text-sky-400 transition"
            >
              ← Back to Super Admin Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}