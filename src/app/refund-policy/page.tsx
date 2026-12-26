import LegalPageLayout from '@/components/LegalPageLayout';

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout title="Refund & Cancellation Policy" updatedAt="December 2026">
      <p>
        This policy governs refunds, reversals, and cancellations for B2B transactions conducted on{' '}
        <strong>MJ Pay</strong> (operated by <strong>M J DIGITAL</strong>).
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">1. Failed Utility, Recharge &amp; DMT Transactions</h2>
      <p>
        If a prepaid recharge, FASTag top-up, BBPS bill payment, or DMT transfer fails at the
        operator/bank end after wallet debit, the amount is automatically credited back to the
        partner&apos;s MJ Pay main wallet immediately or upon webhook confirmation.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">2. Pending Transactions</h2>
      <p>
        Transactions marked <strong>Pending</strong> are reconciled with the bank/operator within
        T+1 to T+3 working days. If confirmed failed, the full amount is refunded to the partner
        wallet.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">3. Wallet Top-Ups via Payment Gateway</h2>
      <p>
        If a Razorpay/online wallet top-up amount is debited from your bank but not credited to
        your MJ Pay wallet, it is either credited upon reconciliation or auto-refunded to the
        original payment source within 5–7 working days as per banking timelines.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">4. Travel Bookings</h2>
      <p>
        IRCTC, Flight, and Bus cancellations and refunds are governed by the respective carrier /
        IRCTC cancellation rules and applicable service charges.
      </p>
    </LegalPageLayout>
  );
}