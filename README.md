# MJ Pay — Complete Full-Stack B2B Fintech Portal (v2)

Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + PostgreSQL**.

## Included Modules
- **Frontend Portal UI (`/`):** Full MJ Pay V2 interactive dashboard (Dark glassmorphic default + Light mode toggle, 4-tier role switcher, Recharge, BBPS, Credit Card, AEPS Biometric, DMT Transfer, Travel Hub, Wallet & Duplicate UTR Protection, Passbook Ledger, Partner Network & Fund Transfer, Helpdesk, Printable Receipts, and Super Admin Control Hub).
- **Login + Brevo OTP UI (`/login`):** Password visibility toggle + 2-Step Email OTP flow.
- **Backend APIs (`/api/*`):** Atomic Wallet Debit, 3-Tier Commission Engine (Retailer -> Distributor -> Master Distributor with 5% TDS), Multi-Provider Recharge Adapter (Paysprint / Cyrus / InstantPay + Sandbox), Razorpay Auto Top-Up Webhook, Operator API Switcher, Commission Slab Editor, and Telegram Security Alerts.

## Setup & Run Locally
1. Extract this ZIP and open the folder in VS Code.
2. Install packages:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your `DATABASE_URL` & `JWT_SECRET`.
4. Sync PostgreSQL database & seed Super Admin + Operators:
   ```bash
   npx prisma db push
   npx prisma generate
   npx tsx prisma/seed.ts
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000` (Dashboard) or `http://localhost:3000/login` (Auth Screen).

## Default Super Admin Credentials (after seed)
- **Email / UserCode:** `admin@mjpay.in` / `ADM001`
- **Password:** `Admin@123456`
- **Demo T-PIN:** `1234`
