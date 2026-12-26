import Link from 'next/link';
import { MapPin, Phone, Mail, ArrowUp } from 'lucide-react';

export default function LegalPageLayout({
  title,
  sectionHeading,
  updatedAt,
  children,
}: {
  title: string;
  sectionHeading: string;
  updatedAt: string;
  children: React.ReactNode;
}) {
  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-slate-800">
      {/* STICKY WHITE HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white flex items-center justify-center font-black text-base shadow-sm">
              MJ
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900">
              MJ <span className="text-[#2fa4ff]">Pay</span>
            </span>
          </Link>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-semibold text-slate-700">
            <Link href="/#services" className="hidden sm:inline hover:text-[#2fa4ff] transition">
              Services
            </Link>
            <Link href="/#about" className="hidden sm:inline hover:text-[#2fa4ff] transition">
              About Us
            </Link>
            <Link href="/#contact" className="hidden sm:inline hover:text-[#2fa4ff] transition">
              Contact Us
            </Link>
            <Link
              href="/login"
              className="px-6 py-2 rounded-full bg-[#2fa4ff] hover:bg-sky-600 text-white text-xs font-extrabold tracking-wide shadow-sm transition"
            >
              LOG IN
            </Link>
          </nav>
        </div>
      </header>

      {/* FULL-WIDTH CORPORATE BLUE HERO BANNER WITH BREADCRUMB */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#4b6ca5] via-[#5d80bc] to-[#43649e] text-white">
        {/* Subtle Geometric Background Panels */}
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -left-10 top-0 h-full w-64 bg-white/15 skew-x-[-12deg]" />
          <div className="absolute left-56 top-0 h-full w-24 bg-slate-950/15" />
          <div className="absolute right-12 -top-10 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute right-0 bottom-0 h-32 w-80 bg-slate-950/15 skew-x-[15deg]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {title}
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs sm:text-sm text-sky-100/90">
            <Link href="/" className="underline underline-offset-4 hover:text-white font-semibold">
              Home
            </Link>
            <span>&gt;</span>
            <span className="text-white/95">{title}</span>
          </div>
        </div>
      </section>

      {/* FULL-PAGE CLEAN WHITE EDITORIAL CONTENT */}
      <main className="flex-1 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 mb-6 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[#2fa4ff]">
              {sectionHeading}
            </h2>
            <span className="text-xs font-medium text-slate-400">
              Last Updated: {updatedAt}
            </span>
          </div>

          <div className="space-y-4 text-sm leading-7 text-slate-700">{children}</div>
        </div>
      </main>

      {/* CORPORATE SKY-BLUE FOOTER */}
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

        <div className="bg-white text-slate-600 border-t border-slate-100 py-5 px-4">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-3 text-xs">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-semibold">
              <Link href="/terms" className="hover:text-[#2fa4ff] transition">
                • Terms &amp; Conditions
              </Link>
              <Link href="/privacy" className="hover:text-[#2fa4ff] transition">
                • Privacy Policy
              </Link>
              <Link href="/refund-policy" className="hover:text-[#2fa4ff] transition">
                • Refund &amp; Cancellation Policy
              </Link>
              <Link href="/grievance" className="hover:text-[#2fa4ff] transition">
                • Grievance Redressal Policy
              </Link>
            </div>
            <div className="text-[11px] text-slate-400">
              Copyright © M J DIGITAL {new Date().getFullYear()}. All Rights Reserved.
            </div>
          </div>
        </div>
      </footer>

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