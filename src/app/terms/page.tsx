import LegalPageLayout from '@/components/LegalPageLayout';

export default function TermsPage() {
  return (
    <LegalPageLayout title="Terms & Conditions" updatedAt="December 2026">
      <p>
        Welcome to <strong>MJ Pay</strong> (<code>https://mjpay.store</code>), a B2B digital
        fintech, utility payment, and travel booking platform operated by{' '}
        <strong>M J DIGITAL</strong>, Danilimda, Ahmedabad, Gujarat, India.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">1. Eligibility &amp; KYC</h2>
      <p>
        Access to MJ Pay B2B services (AEPS, DMT, BBPS, Recharge, FASTag, and Travel bookings) is
        strictly limited to KYC-verified Retailers, Distributors, and Master Distributors. Partners
        must provide valid PAN, Aadhaar, and business details during onboarding.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">2. Account &amp; T-PIN Security</h2>
      <p>
        Partners are solely responsible for maintaining the confidentiality of their Login
        Password, Email OTP, and Transaction T-PIN. M J DIGITAL shall not be liable for losses
        arising from credential sharing or unauthorized device access.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">3. Prepaid Wallet &amp; Compliance</h2>
      <p>
        All transactions are executed strictly against available prepaid wallet balances. Any
        fraudulent activity, chargeback abuse, or violation of RBI/NPCI/IRCTC guidelines will
        result in immediate account suspension and legal reporting.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">4. Jurisdiction</h2>
      <p>
        All disputes arising under these Terms are subject to the exclusive jurisdiction of the
        courts in Ahmedabad, Gujarat, India.
      </p>
    </LegalPageLayout>
  );
}