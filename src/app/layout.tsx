import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MJ Pay — B2B Fintech Portal',
  description: 'Multi-Tier B2B Recharge, BBPS, AEPS, DMT & Travel Portal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
