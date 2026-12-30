'use client';

import PartnerSupportContacts from '@/components/PartnerSupportContacts';
import { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Fingerprint,
  Send,
  TrainFront,
  Plane,
  Receipt,
  Car,
  Smartphone,
  CheckCircle2,
  Headphones,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Menu,
  X,
  Building2,
  Zap,
  Users,
  Clock,
  ArrowUp,
  Lock,
} from 'lucide-react';

const featuredServices = [
  {
    id: 'aeps-dmt',
    title: 'AEPS Banking & Money Transfer',
    subtitle: 'Turn your retail shop into a Mini ATM & Domestic Remittance Point',
    desc: 'Offer Aadhaar-enabled cash withdrawal, balance enquiry, mini statement, and instant IMPS/NEFT Domestic Money Transfer (DMT) to any bank across India with real-time wallet settlement.',
    badge: 'Banking & Remittance',
    accent: 'from-blue-600 to-indigo-600',
    ring: 'border-blue-200 bg-blue-50',
    icon: Fingerprint,
    highlights: ['Biometric Aadhaar Cash Withdrawal', '24x7 Instant IMPS DMT', 'Auto-Reconciled Ledger'],
  },
  {
    id: 'travel',
    title: 'Travel Hub — IRCTC, Flight & Bus',
    subtitle: 'All-in-one B2B travel booking engine for agents',
    desc: 'Book confirmed train tickets, domestic & international flights, and pan-India bus seats with transparent B2B fares, instant PNR confirmation, and direct agent commissions.',
    badge: 'Travel Services',
    accent: 'from-sky-500 to-cyan-600',
    ring: 'border-sky-200 bg-sky-50',
    icon: Plane,
    highlights: ['Authorized Travel Desk Support', 'Live Seat & Fare Inventory', 'Instant Ticket Receipts'],
  },
  {
    id: 'fastag-recharge',
    title: 'FASTag, Mobile & DTH Recharge',
    subtitle: 'Instant top-ups for every major Indian operator & highway bank',
    desc: 'Process prepaid mobile, postpaid, DTH, and FASTag recharges in seconds. High success rate with automated pre-debit verification and instant wallet refund on failed transactions.',
    badge: 'Instant Recharges',
    accent: 'from-emerald-500 to-teal-600',
    ring: 'border-emerald-200 bg-emerald-50',
    icon: Car,
    highlights: ['All Telecom & DTH Operators', 'NHAI FASTag Top-ups', 'Instant Auto-Refund Protection'],
  },
  {
    id: 'bbps',
    title: 'BBPS Utility Bill Payments',
    subtitle: 'Electricity, Gas, Water, Broadband & Insurance Premiums',
    desc: 'Fetch live bill amounts and clear utility bills across 200+ Bharat BillPay billers with downloadable customer receipts and zero manual follow-ups.',
    badge: 'Bharat BillPay',
    accent: 'from-violet-600 to-purple-600',
    ring: 'border-violet-200 bg-violet-50',
    icon: Receipt,
    highlights: ['Live Bill Fetch & Verification', 'Instant Digital Receipts', 'Attractive Per-Bill Margin'],
  },
];

const serviceCards = [
  {
    icon: Fingerprint,
    title: 'AEPS Cash Withdrawal',
    desc: 'Aadhaar biometric banking, balance check, and mini statements for walk-in customers.',
    color: 'bg-blue-600',
  },
  {
    icon: Send,
    title: 'DMT Money Transfer',
    desc: 'Send money safely to any Indian bank account via IMPS/NEFT in seconds.',
    color: 'bg-indigo-600',
  },
  {
    icon: TrainFront,
    title: 'IRCTC, Flight & Bus',
    desc: 'Complete B2B travel booking platform with competitive fares and fast support.',
    color: 'bg-sky-600',
  },
  {
    icon: Car,
    title: 'FASTag & Recharges',
    desc: 'Seamless FASTag top-up along with prepaid mobile and DTH recharges.',
    color: 'bg-emerald-600',
  },
  {
    icon: Receipt,
    title: 'BBPS Utility Bills',
    desc: 'Electricity, piped gas, water, landline, broadband, and loan EMI payments.',
    color: 'bg-violet-600',
  },
  {
    icon: Smartphone,
    title: 'White-Label & Network',
    desc: 'Manage Retailers, Distributors, and Master Distributors with custom commission slabs.',
    color: 'bg-amber-600',
  },
];

export default function PublicLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    businessName: '',
    partnerType: 'Retailer ID',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitSuccess('');
    setSubmitError('');

    try {
      const res = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit enquiry.');
      } else {
        setSubmitSuccess(data.message || 'Enquiry submitted successfully!');
        setForm({
          fullName: '',
          email: '',
          phone: '',
          businessName: '',
          partnerType: 'Retailer ID',
          details: '',
        });
      }
    } catch {
      setSubmitError('Network error. Please try again or email support@mjpay.store.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-800 scroll-smooth">
      {/* STICKY CORPORATE HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center font-black text-base shadow-md shadow-blue-500/25">
              MJ
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-slate-900 leading-none">
                MJ <span className="text-sky-600">Pay</span>
              </div>
              <div className="text-[10px] font-semibold text-slate-400 tracking-wide">
                A UNIT OF M J DIGITAL
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#products" className="hover:text-sky-600 transition">
              Products
            </a>
            <a href="#services" className="hover:text-sky-600 transition">
              Services
            </a>
            <a href="#about" className="hover:text-sky-600 transition">
              About Us
            </a>
            <a href="#contact" className="hover:text-sky-600 transition">
              Contact Us
            </a>
            <Link
              href="/login"
              className="px-6 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold tracking-wide shadow-md shadow-sky-500/30 transition"
            >
              LOG IN
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full bg-sky-500 text-white text-xs font-bold"
            >
              LOG IN
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2 text-sm font-semibold text-slate-700 shadow-lg">
            <a
              href="#products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 hover:text-sky-600"
            >
              Products
            </a>
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 hover:text-sky-600"
            >
              Services
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 hover:text-sky-600"
            >
              About Us
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 hover:text-sky-600"
            >
              Contact Us
            </a>
          </div>
        )}
      </header>

      {/* HERO BANNER (BizzSolution Soft Sky-Blue Style) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#e0f2fe] via-[#eff8ff] to-[#dbeafe] border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 bg-white/80 border border-sky-200 px-3.5 py-1.5 rounded-full">
              <Zap className="w-3.5 h-3.5 text-sky-600" /> Boost Your Business with Ease
            </span>

            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight tracking-tight">
              We Help <span className="text-sky-600">Grow Your</span> Digital Business.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              MJ Pay empowers Indian retailers, travel agents, and distributors with one secure
              B2B platform for AEPS Banking, DMT, BBPS Bill Payments, Recharges, FASTag, and
              Travel Bookings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#contact"
                className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold tracking-wide shadow-lg shadow-blue-600/25 inline-flex items-center gap-2 transition"
              >
                GET STARTED <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/login"
                className="px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-blue-700 border border-blue-200 text-xs font-extrabold tracking-wide inline-flex items-center gap-2 transition"
              >
                <Lock className="w-3.5 h-3.5" /> PARTNER LOGIN
              </Link>
            </div>
          </div>

          {/* Right Visual Dashboard Preview Card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl shadow-sky-900/10 border border-sky-100">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">Unified B2B Portal</div>
                  <div className="text-base font-extrabold text-slate-900">MJ Pay Digital Ecosystem</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                  ● 99.9% Uptime
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4">
                  <Fingerprint className="w-6 h-6 text-blue-600 mb-2" />
                  <div className="text-xs font-extrabold text-slate-900">AEPS &amp; DMT</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Instant bank payouts</div>
                </div>
                <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
                  <Plane className="w-6 h-6 text-indigo-600 mb-2" />
                  <div className="text-xs font-extrabold text-slate-900">IRCTC &amp; Flights</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">All-India travel hub</div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
                  <Receipt className="w-6 h-6 text-emerald-600 mb-2" />
                  <div className="text-xs font-extrabold text-slate-900">BBPS &amp; FASTag</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">200+ utility billers</div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
                  <ShieldCheck className="w-6 h-6 text-amber-600 mb-2" />
                  <div className="text-xs font-extrabold text-slate-900">T-PIN + 2FA OTP</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Bank-grade security</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE OUR PRODUCTS INTRO */}
      <section id="products" className="py-12 text-center px-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Explore <span className="text-sky-600">Our Products</span>
        </h2>
        <p className="text-sm text-slate-500 max-w-2xl mx-auto mt-2">
          Streamline every customer transaction with fast, secure, and transparent digital financial
          services built for Indian retail businesses.
        </p>
      </section>

      {/* GET TO KNOW US STRIP (BizzSolution Warm Pastel Accent) */}
      <section className="bg-[#fef3dc] border-y border-amber-100 py-12 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <h3 className="text-2xl font-extrabold text-slate-900">
              Get to <span className="text-sky-600">Know Us</span>
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Operated by <strong>M J DIGITAL</strong> (Ahmedabad, Gujarat), MJ Pay delivers
              reliable utility payment, domestic remittance, and travel booking infrastructure for
              Retailers, Distributors, and Master Distributors. With instant wallet ledger tracking,
              automated commission slabs, and dedicated support, we help local shop owners grow
              consistent daily income.
            </p>
          </div>
          <div className="md:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-amber-100">
              <div className="text-2xl font-black text-sky-600">100%</div>
              <div className="text-xs font-bold text-slate-700 mt-1">Transparent Ledger</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-amber-100">
              <div className="text-2xl font-black text-blue-700">2FA</div>
              <div className="text-xs font-bold text-slate-700 mt-1">Email OTP &amp; T-PIN</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-amber-100">
              <div className="text-2xl font-black text-emerald-600">Instant</div>
              <div className="text-xs font-bold text-slate-700 mt-1">Auto-Refund Engine</div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-amber-100">
              <div className="text-2xl font-black text-indigo-600">24×7</div>
              <div className="text-xs font-bold text-slate-700 mt-1">Prepaid Wallet Top-Up</div>
            </div>
          </div>
        </div>
      </section>

      {/* ALTERNATING FEATURE SHOWCASE */}
      <section className="py-16 bg-gradient-to-b from-[#f4f9ff] to-white px-4">
        <div className="max-w-6xl mx-auto space-y-14">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Power Every <span className="text-sky-600">Daily Transaction</span>
            </h2>
          </div>

          {featuredServices.map((item, idx) => {
            const Icon = item.icon;
            const reversed = idx % 2 === 1;
            return (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
              >
                <div className={`md:col-span-5 ${reversed ? 'md:order-2' : ''}`}>
                  <div
                    className={`rounded-3xl border-2 ${item.ring} p-8 flex flex-col items-center justify-center text-center shadow-sm`}
                  >
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.accent} text-white flex items-center justify-center shadow-lg mb-4`}
                    >
                      <Icon className="w-8 h-8" />
                    </div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      {item.badge}
                    </span>
                    <div className="text-base font-extrabold text-slate-900 mt-1">
                      {item.title}
                    </div>
                  </div>
                </div>

                <div className={`md:col-span-7 space-y-3 ${reversed ? 'md:order-1' : ''}`}>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs font-bold text-sky-600 uppercase tracking-wide">
                    {item.subtitle}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  <ul className="pt-2 space-y-1.5">
                    {item.highlights.map((point) => (
                      <li key={point} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SERVICES GRID CARDS */}
      <section id="services" className="py-16 bg-slate-50 border-y border-slate-100 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-sky-600">Services</h2>
            <p className="text-sm text-slate-500 mt-1">
              Everything a modern digital seva kendra or travel agency needs under one login.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white border border-slate-100 p-6 shadow-sm hover:shadow-md transition"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${card.color} text-white flex items-center justify-center mb-4 shadow-sm`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{card.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT US / WHY CHOOSE MJ PAY */}
      <section id="about" className="py-16 bg-white px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            About <span className="text-sky-600">Us</span>
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto mt-3 leading-relaxed">
            We are committed to delivering reliable B2B fintech and travel solutions across India.
            With compliance-first onboarding, real-time wallet accounting, and responsive support,
            MJ Pay helps entrepreneurs scale smoothly.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-full border-2 border-blue-200 bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Bank-Grade Security</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Every session is protected with 256-bit HTTPS, Brevo Email OTP, and Transaction
                T-PIN authentication.
              </p>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-full border-2 border-sky-200 bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Multi-Tier Partner Model</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Dedicated dashboards for Retailers, Distributors, and Master Distributors with
                real-time commission tracking.
              </p>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
              <div className="w-14 h-14 mx-auto rounded-full border-2 border-emerald-200 bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">Fast Dispute Resolution</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Built-in ticket desk, automated failed-transaction refunds, and responsive partner
                support in Ahmedabad.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ENQUIRE / CONTACT FORM (Connected Directly to Telegram) */}
      <section id="contact" className="py-16 bg-slate-50 border-t border-slate-100 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
              Enquire
            </div>
            <h2 className="text-3xl font-black text-slate-900 leading-tight">
              Need A Solution?{' '}
              <span className="text-sky-500 block">Get In Touch With Us!</span>
            </h2>
            <p className="text-sm font-bold text-blue-900">We Have Got Your Back!</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apply for a new Retailer, Distributor, or Master Distributor ID, or ask about API
              and white-label onboarding. Our team responds promptly during business hours.
            </p>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2.5">
                <Headphones className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Support Hours: Mon–Sat, 9:30 AM – 7:30 PM IST</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                <span>support@mjpay.store</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span>M J DIGITAL, Danilimda, Ahmedabad, Gujarat, India</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            {submitSuccess && (
              <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Enter Full Name"
                  className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Enter Email Address"
                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    placeholder="10-Digit Mobile Number"
                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company / Shop Name
                  </label>
                  <input
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Enter Shop / Business Name"
                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Interested Plan
                  </label>
                  <select
                    value={form.partnerType}
                    onChange={(e) => setForm({ ...form, partnerType: e.target.value })}
                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-xs text-slate-900 bg-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  >
                    <option value="Retailer ID">Retailer ID</option>
                    <option value="Distributor ID">Distributor ID</option>
                    <option value="Master Distributor ID">Master Distributor ID</option>
                    <option value="White-Label / API">White-Label / API</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enquiry Details *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={300}
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  placeholder="Enter Enquiry Details (City, State & Services needed — max 300 chars)"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-2.5 rounded-full bg-blue-800 hover:bg-blue-900 text-white text-xs font-extrabold tracking-wider shadow-md disabled:opacity-60 transition"
              >
                {submitting ? 'SENDING...' : 'SUBMIT'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <PartnerSupportContacts scope="public" />
      </div>

      {/* BRIGHT SKY-BLUE CORPORATE FOOTER BAR (BizzSolution Style) */}
      <footer className="bg-[#2fa4ff] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-xs">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 shrink-0 mt-0.5 text-white/90" />
            <div>
              <div className="font-extrabold text-sm">M J DIGITAL</div>
              <div className="text-white/90 leading-relaxed mt-0.5">
                Danilimda, Ahmedabad,
                <br />
                Gujarat - 380028, India
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 md:justify-center">
            <Phone className="w-5 h-5 shrink-0 text-white/90" />
            <div>
              <div className="font-bold">Partner Helpdesk</div>
              <div className="text-white/90">Mon–Sat, 9:30 AM – 7:30 PM IST</div>
            </div>
          </div>

          <div className="flex items-center gap-3 md:justify-end">
            <Mail className="w-5 h-5 shrink-0 text-white/90" />
            <a href="mailto:support@mjpay.store" className="font-bold hover:underline">
              support@mjpay.store
            </a>
          </div>
        </div>

        {/* BOTTOM LEGAL POLICY BAR (Direct URLs for Razorpay & Paysprint KYC) */}
        <div className="bg-white text-slate-600 border-t border-slate-100 py-5 px-4">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-3 text-xs">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-semibold">
              <Link href="/terms" className="hover:text-sky-600 transition">
                • Terms &amp; Conditions
              </Link>
              <Link href="/privacy" className="hover:text-sky-600 transition">
                • Privacy Policy
              </Link>
              <Link href="/refund-policy" className="hover:text-sky-600 transition">
                • Refund &amp; Cancellation Policy
              </Link>
              <Link href="/grievance" className="hover:text-sky-600 transition">
                • Grievance Redressal Policy
              </Link>
            </div>
            <div className="text-[11px] text-slate-400">
              Copyright © M J DIGITAL {new Date().getFullYear()}. All Rights Reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <a
        href="#top"
        aria-label="Back to top"
        className="fixed bottom-5 right-5 z-30 w-10 h-10 rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-lg flex items-center justify-center transition"
      >
        <ArrowUp className="w-4 h-4" />
      </a>
    </div>
  );
}