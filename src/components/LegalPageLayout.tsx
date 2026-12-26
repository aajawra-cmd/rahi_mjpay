import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function LegalPageLayout({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-black text-lg text-slate-900">
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm">
              MJ
            </span>
            MJ <span className="text-sky-600">Pay</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 mb-2">
              <ShieldCheck className="w-4 h-4" /> M J DIGITAL — Legal Compliance
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{title}</h1>
            <p className="text-xs text-slate-400 mt-1">Last Updated: {updatedAt}</p>
          </div>
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">{children}</div>
        </div>
      </main>
    </div>
  );
}