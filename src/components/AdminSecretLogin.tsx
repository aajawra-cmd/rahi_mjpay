'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Eye, EyeOff, KeyRound, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AdminSecretLogin({ adminSecret }: { adminSecret: string }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (!otpStep) {
        // Step 1: Verify Super Admin ID + Password and request Brevo OTP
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

      // Step 2: Verify 6-digit OTP using otpToken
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

  return (
    <div className="min-h-screen bg-[#060b18] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-sky-500/25 bg-[#0c1428] shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#0a1d4e] via-[#13358a] to-[#0369a1] p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-sky-200" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-sky-200">
                Restricted HQ Access
              </div>
              <h1 className="text-lg font-extrabold text-white">MJ Pay Super Admin</h1>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">Password</label>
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
            Only authorized <span className="text-slate-300 font-semibold">SUPER_ADMIN</span> accounts are permitted on
            this endpoint. All login attempts are logged.
          </p>
        </form>
      </div>
    </div>
  );
}