'use client';

import { useEffect, useState } from 'react';
import { Phone, Mail, MessageCircle, Clock, Headphones } from 'lucide-react';

interface SupportContact {
  id: string;
  name: string;
  department: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  workingHours: string;
}

function buildWhatsAppUrl(raw: string, department: string): string {
  const digits = raw.replace(/\D/g, '');
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(`Hello MJ Pay ${department}, I need assistance.`);
  return `https://wa.me/${fullNumber}?text=${text}`;
}

export default function PartnerSupportContacts({
  scope = 'partner',
}: {
  scope?: 'partner' | 'public';
}) {
  const [contacts, setContacts] = useState<SupportContact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url =
      scope === 'public'
        ? '/api/support-contacts?scope=public'
        : '/api/support-contacts';

    fetch(url, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => setContacts(data.contacts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [scope]);

  if (loading || contacts.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Headphones className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-extrabold text-slate-900">
          Direct Support Desks
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {contacts.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-extrabold uppercase tracking-wide">
                {c.department}
              </span>
              <div className="text-sm font-extrabold text-slate-900 mt-1.5">{c.name}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{c.workingHours}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <a
                href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
                className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>

              {c.whatsapp && (
                <a
                  href={buildWhatsAppUrl(c.whatsapp, c.department)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[100px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              )}

              {c.email && (
                <a
                  href={`mailto:${c.email}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold truncate transition"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{c.email}</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}