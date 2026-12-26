'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowRight,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Plane,
  TrainFront,
  Fingerprint,
  Receipt,
  Smartphone,
  Car,
  Send,
  Headphones,
  Building2,
  FileText,
  Phone,
  MapPin,
  Users,
  Zap,
  X,
} from 'lucide-react';

function createCaptcha(length = 5): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

type ModalType = 'terms' | 'privacy' | 'refund' | 'signup' | null;

export default function PartnerLoginPage() {
  const router = useRouter();

  // Login & OTP State
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Captcha State (generated in useEffect to avoid hydration mismatch)
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');

  // Brevo 2FA OTP State
  const [otpStep, setOtpStep] = useState(false);
  const [otpToken, setOtpToken] = useState('');
  const [otp, setOtp] = useState('');

  // UI Status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // New Partner Enquiry Form State
  const [enquirySent, setEnquirySent] = useState(false);
  const [enquiry, setEnquiry] = useState({
    fullName: '',
    mobile: '',
    email: '',
    shopName: '',
    city: '',
    role: 'RETAILER',
  });

  useEffect(() => {
    setCaptchaCode(createCaptcha(5));
    const savedId = localStorage.getItem('mjpay_saved_partner_id');
    if (savedId) setIdentifier(savedId);
  }, []);

  const refreshCaptcha = () => {
    setCaptchaCode(createCaptcha(5));
    setCaptchaInput('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!otpStep) {
      if (captchaInput.trim().toUpperCase() !== captchaCode) {
        setError('Invalid Captcha code. Please re-enter carefully.');
        refreshCaptcha();
        return;
      }

      setLoading(true);
      try {
        const cleanId = identifier.trim();
        if (rememberMe) {
          localStorage.setItem('mjpay_saved_partner_id', cleanId);
        } else {
          localStorage.removeItem('mjpay_saved_partner_id');
        }

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: cleanId,
            password,
            loginPortal: 'PARTNER',
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Invalid credentials');
          refreshCaptcha();
          setLoading(false);
          return;
        }

        if (data.otpToken) {
          setOtpToken(data.otpToken);
          setOtpStep(true);
          setInfo(data.message || '6-digit verification OTP sent to your registered email.');
          setLoading(false);
          return;
        }

        router.push('/');
        router.refresh();
      } catch {
        setError('Unable to reach server. Please check your internet connection.');
        setLoading(false);
      }
      return;
    }

    // Step 2: Verify Brevo Email OTP
    setLoading(true);
    try {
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
      setError('OTP verification failed. Please try again.');
      setLoading(false);
    }
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquirySent(true);
  };

  const serviceTiles = [
    { icon: Fingerprint, label: 'AEPS Banking', sub: 'Cash Withdrawal', color: 'from-blue-500 to-indigo-600' },
    { icon: Send, label: 'DMT Transfer', sub: 'Instant IMPS', color: 'from-cyan-500 to-blue-600' },
    { icon: TrainFront, label: 'IRCTC Rail', sub: 'Authorized Agent', color: 'from-orange-500 to-rose-600' },
    { icon: Plane, label: 'Flight & Bus', sub: 'Best B2B Fares', color: 'from-sky-500 to-blue-700' },
    { icon: Receipt, label: 'BBPS Bill Pay', sub: 'Electricity & Gas', color: 'from-emerald-500 to-teal-600' },
    { icon: Car, label: 'FASTag & Recharge', sub: 'All Operators', color: 'from-violet-500 to-purple-600' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#071433] text-white selection:bg-sky-500 selection:text-white">
      {/* HERO SECTION (DigiSeva + KliqPay Inspired Split Layout) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06163a] via-[#0c2d73] to-[#084c9e]">
        {/* Ambient Decorative Glows & Subtle Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #38bdf8 0%, transparent 45%), radial-gradient(circle at 80% 70%, #6366f1 0%, transparent 45%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        {/* Top Mini Header */}
        <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-700 flex items-center justify-center font-black text-lg tracking-tight shadow-lg shadow-sky-500/30">
              MJ
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight leading-none">
                MJ <span className="text-sky-300">PAY</span>
              </div>
              <div className="text-[11px] text-sky-200/80 font-medium">
                Digital Seva • One Click for Every Pay
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-sky-100/90">
            <a href="#services-footer" className="hover:text-white transition">
              Services
            </a>
            <a href="#company-footer" className="hover:text-white transition">
              About Us
            </a>
            <a href="#contact-footer" className="hover:text-white transition">
              Support
            </a>
            <button
              type="button"
              onClick={() => {
                setEnquirySent(false);
                setActiveModal('signup');
              }}
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white transition"
            >
              Become a Partner
            </button>
          </div>
        </header>

        {/* Main Split Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* LEFT SHOWCASE COLUMN */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200 backdrop-blur">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              India&apos;s Fast &amp; Reliable B2B Fintech, Banking &amp; Travel Network
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                Bharat ke har{' '}
                <span className="text-sky-300">digital sapne ko</span> hum bana rahe hain{' '}
                <span className="text-rose-400">sach.</span>
              </h1>
              <p className="text-sm sm:text-base text-sky-100/85 max-w-xl leading-relaxed">
                MJ Pay ke saath apni dukan ko banayein Digital Banking, Bill Payment, Recharge aur
                Travel Hub — high commission, instant settlement aur 100% secure platform ke saath.
              </p>
            </div>

            {/* Service Ecosystem Cards (KliqPay / DigiSeva Inspired) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl">
              {serviceTiles.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="group rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md p-3.5 flex items-center gap-3 transition"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shrink-0 shadow-md`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.label}</div>
                      <div className="text-[11px] text-sky-200/80 truncate">{item.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Glass Trust Bar (DigiSeva Style) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl pt-2">
              <div className="rounded-xl bg-slate-950/35 border border-white/15 px-3.5 py-2.5 flex items-center gap-2.5 backdrop-blur">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Secure &amp; Reliable</div>
                  <div className="text-[10px] text-sky-200/80">256-bit SSL + Email OTP</div>
                </div>
              </div>
              <div className="rounded-xl bg-slate-950/35 border border-white/15 px-3.5 py-2.5 flex items-center gap-2.5 backdrop-blur">
                <Users className="w-5 h-5 text-sky-300 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Growing Network</div>
                  <div className="text-[10px] text-sky-200/80">Retailers &amp; Distributors</div>
                </div>
              </div>
              <div className="rounded-xl bg-slate-950/35 border border-white/15 px-3.5 py-2.5 flex items-center gap-2.5 backdrop-blur">
                <Headphones className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Dedicated Support</div>
                  <div className="text-[10px] text-sky-200/80">Fast Dispute Resolution</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT FLOATING WHITE LOGIN CARD (DigiSeva Style) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-3xl bg-white text-slate-800 shadow-2xl shadow-slate-950/50 border border-white/60 overflow-hidden">
              <div className="p-6 sm:p-8">
                {/* Card Brand Header */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-base shadow-md">
                      MJ
                    </div>
                    <span className="text-2xl font-black tracking-tight text-slate-900">
                      MJ<span className="text-blue-600">Pay</span>
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {otpStep ? 'Verify Email OTP' : 'Welcome Back!'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {otpStep
                      ? 'Enter the 6-digit security code sent to your email'
                      : 'Login to your MJ Pay Partner Account'}
                  </p>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{error}</span>
                  </div>
                )}

                {info && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{info}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {!otpStep ? (
                    <>
                      {/* Login ID */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Login ID / Registered Email
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            required
                            autoComplete="username"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="e.g. RT00101 or partner@email.com"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            required
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 p-0.5"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Captcha Box (DigiSeva Style) */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Captcha Code
                        </label>
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="flex-1 select-none rounded-xl border border-slate-200 bg-gradient-to-r from-slate-100 via-blue-50 to-slate-100 py-2 text-center font-mono text-lg font-black tracking-[0.45em] text-slate-800 line-through decoration-blue-400/40"
                            aria-label="Captcha challenge"
                          >
                            {captchaCode || '-----'}
                          </div>
                          <button
                            type="button"
                            onClick={refreshCaptcha}
                            title="Refresh Captcha"
                            className="h-11 w-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-600 hover:text-blue-700 flex items-center justify-center transition"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          required
                          value={captchaInput}
                          onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                          placeholder="ENTER CAPTCHA CODE"
                          maxLength={6}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
                        />
                      </div>

                      {/* Remember Me & Forgot Password */}
                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          Remember ID
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setInfo(
                              'For password reset, please contact your Distributor or email support@mjpay.store with your Agent ID.'
                            )
                          }
                          className="font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </>
                  ) : (
                    /* Step 2: 6-Digit Email OTP Field */
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                        Enter 6-Digit Email OTP
                      </label>
                      <input
                        required
                        autoFocus
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="• • • • • •"
                        className="w-full rounded-xl border-2 border-blue-200 bg-blue-50/40 px-4 py-3 text-center font-mono text-xl font-black tracking-[0.4em] text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 disabled:opacity-60 transition"
                  >
                    <Lock className="w-4 h-4" />
                    {loading
                      ? 'Please wait...'
                      : otpStep
                      ? 'VERIFY OTP & LOGIN'
                      : 'LOGIN SECURELY'}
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
                        refreshCaptcha();
                      }}
                      className="w-full text-xs font-semibold text-slate-500 hover:text-blue-600 pt-1"
                    >
                      ← Back to Login / Resend OTP
                    </button>
                  )}
                </form>

                {/* New Partner Sign Up Trigger */}
                <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
                  New Partner?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setEnquirySent(false);
                      setActiveModal('signup');
                    }}
                    className="font-bold text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    Apply for Retailer / Distributor ID
                  </button>
                  <div className="mt-2 text-[11px] text-slate-400">
                    Powered by <span className="font-semibold text-slate-600">M J DIGITAL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL CORPORATE & LEGAL FOOTER (DigiSeva Style 4-Column Cards) */}
      <footer
        id="company-footer"
        className="bg-gradient-to-b from-[#162d6b] to-[#0c1d4a] border-t border-white/10 text-sky-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Column 1: Our Company */}
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-sky-300" /> Our Company
              </h3>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3 text-xs">
                <a href="#" className="block hover:text-white transition">
                  <div className="font-bold text-white">MJ Pay Partner Portal</div>
                  <div className="text-sky-200/75 text-[11px]">B2B Fintech &amp; Utility Network</div>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setEnquirySent(false);
                    setActiveModal('signup');
                  }}
                  className="block text-left w-full hover:text-white transition"
                >
                  <div className="font-bold text-white">Become a Retailer / Distributor</div>
                  <div className="text-sky-200/75 text-[11px]">Start earning instant commission</div>
                </button>
                <a href="#contact-footer" className="block hover:text-white transition">
                  <div className="font-bold text-white">Contact &amp; Helpdesk</div>
                  <div className="text-sky-200/75 text-[11px]">Ahmedabad Head Office</div>
                </a>
              </div>
            </div>

            {/* Column 2: Services */}
            <div id="services-footer">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-3">
                <Smartphone className="w-4 h-4 text-sky-300" /> Services
              </h3>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3 text-xs">
                <div>
                  <div className="font-bold text-white">AEPS &amp; Domestic Money Transfer</div>
                  <div className="text-sky-200/75 text-[11px]">Aadhaar banking &amp; instant IMPS</div>
                </div>
                <div>
                  <div className="font-bold text-white">IRCTC, Flight &amp; Bus Booking</div>
                  <div className="text-sky-200/75 text-[11px]">Complete B2B travel portal</div>
                </div>
                <div>
                  <div className="font-bold text-white">BBPS, Recharge &amp; FASTag</div>
                  <div className="text-sky-200/75 text-[11px]">Electricity, mobile, DTH &amp; toll top-ups</div>
                </div>
              </div>
            </div>

            {/* Column 3: Legal */}
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-sky-300" /> Legal &amp; Policies
              </h3>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveModal('terms')}
                  className="block text-left w-full hover:text-sky-300 transition"
                >
                  <div className="font-bold text-white">Terms &amp; Conditions</div>
                  <div className="text-sky-200/75 text-[11px]">Read our partner terms of service</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('privacy')}
                  className="block text-left w-full hover:text-sky-300 transition"
                >
                  <div className="font-bold text-white">Privacy Policy</div>
                  <div className="text-sky-200/75 text-[11px]">How we protect KYC &amp; transaction data</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('refund')}
                  className="block text-left w-full hover:text-sky-300 transition"
                >
                  <div className="font-bold text-white">Refund &amp; Cancellation Policy</div>
                  <div className="text-sky-200/75 text-[11px]">Auto-refund &amp; failed txn settlement rules</div>
                </button>
              </div>
            </div>

            {/* Column 4: Need Help? */}
            <div id="contact-footer">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-3">
                <Headphones className="w-4 h-4 text-sky-300" /> Need Help?
              </h3>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    Customer &amp; Partner Support
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-bold text-white">
                    <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    support@mjpay.store
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sky-100">
                    <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    Mon–Sat, 9:30 AM – 7:30 PM IST
                  </div>
                </div>
                <div className="pt-2 border-t border-white/10">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    Registered Office
                  </div>
                  <div className="mt-1 flex items-start gap-2 text-[11px] text-sky-100/90 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                    <span>M J DIGITAL, Danilimda, Ahmedabad, Gujarat, India</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-200/75">
            <div>© {new Date().getFullYear()} MJ Pay — A Unit of M J DIGITAL. All Rights Reserved.</div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>256-Bit SSL Secured B2B Fintech Infrastructure</span>
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS: LEGAL POLICIES & NEW PARTNER ENQUIRY */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white text-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0c2d73] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                {activeModal === 'terms' && 'Terms & Conditions — MJ Pay'}
                {activeModal === 'privacy' && 'Privacy Policy — MJ Pay'}
                {activeModal === 'refund' && 'Refund & Cancellation Policy'}
                {activeModal === 'signup' && 'Become an MJ Pay Partner'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[70vh] overflow-y-auto text-xs text-slate-600 space-y-3 leading-relaxed">
              {activeModal === 'terms' && (
                <>
                  <p>
                    MJ Pay is a B2B digital utility, travel, and fintech platform operated by{' '}
                    <strong>M J DIGITAL</strong> (Ahmedabad, Gujarat). Only verified KYC-approved
                    Retailers, Distributors, and Master Distributors may transact on this portal.
                  </p>
                  <p>
                    Partners are responsible for safeguarding their Login Password, Email OTP, and
                    Transaction T-PIN. Misuse of AEPS, DMT, or travel booking APIs will lead to
                    immediate account suspension.
                  </p>
                </>
              )}

              {activeModal === 'privacy' && (
                <>
                  <p>
                    We collect partner identity, business KYC, and transaction logs solely to
                    deliver banking, bill payment, recharge, and travel services in compliance with
                    applicable RBI, NPCI, and Indian IT regulations.
                  </p>
                  <p>
                    All sessions are protected via HTTPS encryption and 2-step email OTP. We never
                    sell or share partner data with unauthorized third parties.
                  </p>
                </>
              )}

              {activeModal === 'refund' && (
                <>
                  <p>
                    <strong>Failed Transactions:</strong> If a recharge, BBPS bill payment, or DMT
                    transfer fails at the operator/provider end, the debited amount is automatically
                    credited back to the partner&apos;s MJ Pay main wallet.
                  </p>
                  <p>
                    <strong>Pending / Disputed Transactions:</strong> Transactions marked Pending
                    are reconciled via provider webhook or T+1 settlement cycle. For manual
                    assistance, write to <strong>support@mjpay.store</strong> with your Order ID.
                  </p>
                </>
              )}

              {activeModal === 'signup' &&
                (enquirySent ? (
                  <div className="py-6 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <div className="text-sm font-extrabold text-slate-900">
                      Partner Request Received!
                    </div>
                    <p className="text-xs text-slate-600">
                      Thank you, <strong>{enquiry.fullName}</strong>. Our onboarding team will
                      contact you on <strong>{enquiry.mobile}</strong> shortly for KYC activation.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Full Name *"
                        value={enquiry.fullName}
                        onChange={(e) => setEnquiry({ ...enquiry, fullName: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <input
                        required
                        placeholder="Mobile Number *"
                        value={enquiry.mobile}
                        onChange={(e) => setEnquiry({ ...enquiry, mobile: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        type="email"
                        placeholder="Email Address *"
                        value={enquiry.email}
                        onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <select
                        value={enquiry.role}
                        onChange={(e) => setEnquiry({ ...enquiry, role: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="RETAILER">Retailer ID</option>
                        <option value="DISTRIBUTOR">Distributor ID</option>
                        <option value="MASTER_DISTRIBUTOR">Master Distributor ID</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Shop / Business Name *"
                        value={enquiry.shopName}
                        onChange={(e) => setEnquiry({ ...enquiry, shopName: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <input
                        required
                        placeholder="City & State *"
                        value={enquiry.city}
                        onChange={(e) => setEnquiry({ ...enquiry, city: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition"
                    >
                      Submit Partner Application
                    </button>
                  </form>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}