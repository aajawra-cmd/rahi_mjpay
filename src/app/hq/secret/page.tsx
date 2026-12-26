import crypto from 'node:crypto';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminSecretLogin from '@/components/AdminSecretLogin';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Authorized Access',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function isValidSecret(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default function SecretAdminLoginPage({
  params,
}: {
  params: { secret: string };
}) {
  const expectedSecret = (process.env.ADMIN_LOGIN_SECRET || '').trim();

  // Fail closed: agar env var set nahi hai ya slug match nahi karta toh seedha 404
  if (!expectedSecret || !isValidSecret(params.secret || '', expectedSecret)) {
    notFound();
  }

  return <AdminSecretLogin adminSecret={params.secret} />;
}