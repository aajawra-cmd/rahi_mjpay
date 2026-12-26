import LegalPageLayout from '@/components/LegalPageLayout';

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      title="Refund & Cancellation Policy"
      sectionHeading="REFUND & CANCELLATION POLICY"
      updatedAt="December 2026"
    >
      <p>
        At <strong>MJ Pay</strong> (operated by <strong>M J DIGITAL</strong>), our foremost goal is
        to provide a seamless, transparent, and trouble-free digital payment experience across{' '}
        <strong>mjpay.store</strong>. Whether you are a Retailer, Distributor, or Master
        Distributor conducting transactions on our platform, our commitment to fair resolution
        remains constant.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        1. Refund / Return / Exchange Policy:
      </h3>
      <p>
        All successful mobile recharge, DTH, FASTag, and BBPS utility bill payment transactions are
        considered final. Once a recharge is delivered or a utility bill is successfully paid to
        the respective operator or biller, no cancellation, refund, or exchange is permitted.
      </p>
      <p>
        Partners and customers are solely responsible for verifying the accuracy of the mobile
        number, DTH subscriber ID, vehicle FASTag number, consumer account number, or bank
        account/IFSC details before confirming any transaction with T-PIN. M J DIGITAL will not be
        liable for transactions executed against incorrectly entered customer details.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        2. Failed or Pending Transactions:
      </h3>
      <p>
        In the event that your MJ Pay wallet has been debited, but the recharge, BBPS bill payment,
        or Domestic Money Transfer (DMT) fails at the operator or bank end, the debited amount is
        automatically refunded back to your MJ Pay main wallet upon instant status or webhook
        confirmation. If a transaction remains <strong>Pending</strong> for more than 24 hours,
        please follow these steps:
      </p>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>Raise a Complaint:</strong> Use the <em>Support Ticket</em> option inside your MJ
          Pay Dashboard or email us at <strong>support@mjpay.store</strong>.
        </li>
        <li>
          <strong>Provide Transaction Details:</strong> Share your Agent ID, Transaction/Order ID,
          Mobile/Consumer Number, Operator/Biller Name, Transaction Amount, and Date &amp; Time for
          fast reconciliation.
        </li>
        <li>
          <strong>Resolution Timeline:</strong> Pending transactions are verified with the banking
          or API partner and either settled or refunded to your wallet within{' '}
          <strong>T+1 to T+3 working days</strong>.
        </li>
      </ul>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        3. Payment Gateway Wallet Top-Up Refunds:
      </h3>
      <p>
        If an online wallet top-up via Razorpay / UPI / NetBanking is debited from your bank
        account but fails to reflect in your MJ Pay wallet, it will either be credited after
        gateway reconciliation or automatically refunded to your original payment source within{' '}
        <strong>5–7 working days</strong> as per bank settlement cycles.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        4. Travel Bookings (IRCTC, Flight &amp; Bus):
      </h3>
      <p>
        Cancellations and refunds for rail, airline, and bus tickets are strictly governed by the
        respective IRCTC, airline, or bus operator cancellation policies. Applicable gateway or
        operator cancellation charges will be deducted before crediting the eligible refund to the
        partner wallet.
      </p>
    </LegalPageLayout>
  );
}