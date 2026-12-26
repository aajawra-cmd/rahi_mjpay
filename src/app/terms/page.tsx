import LegalPageLayout from '@/components/LegalPageLayout';

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms & Conditions"
      sectionHeading="TERMS & CONDITIONS"
      updatedAt="December 2026"
    >
      <p>
        Welcome to <strong>MJ Pay</strong> (<strong>https://mjpay.store</strong>), a B2B digital
        fintech, utility payment, and travel booking portal operated by{' '}
        <strong>M J DIGITAL</strong>, Danilimda, Ahmedabad, Gujarat, India. By accessing or using
        this portal, you agree to comply with these Terms &amp; Conditions.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        1. Partner Eligibility &amp; Mandatory KYC:
      </h3>
      <p>
        MJ Pay is strictly a Business-to-Business (B2B) platform. Only authorized Retailers,
        Distributors, and Master Distributors who complete full identity and business KYC
        (including PAN, Aadhaar, and shop/firm verification) are permitted to transact on AEPS,
        DMT, BBPS, Recharge, FASTag, and Travel services.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        2. Account, OTP &amp; T-PIN Responsibility:
      </h3>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>Credential Safety:</strong> Partners are solely responsible for protecting their
          Login Password, Email OTP, and Transaction T-PIN.
        </li>
        <li>
          <strong>No Unauthorized Sharing:</strong> Sharing an active partner ID with unverified
          third parties or operating from unauthorized locations is strictly prohibited.
        </li>
        <li>
          <strong>Temporary Password Policy:</strong> Newly issued temporary passwords must be
          changed within 3 days, failing which the account is automatically locked for security.
        </li>
      </ul>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        3. Prepaid Wallet &amp; Commission Structure:
      </h3>
      <p>
        All services operate strictly on a prepaid wallet basis. Commissions, surcharges, and
        applicable TDS/GST deductions are calculated automatically according to the active slab
        assigned to your partner tier and may be updated based on regulatory or provider revisions.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        4. Compliance &amp; Prohibited Use:
      </h3>
      <p>
        Partners must adhere to all RBI, NPCI, UIDAI, and IRCTC guidelines. Any suspected fraud,
        biometric misuse, chargeback abuse, split-transaction manipulation, or illegal money
        routing will lead to immediate account termination, wallet hold pending investigation, and
        statutory reporting.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        5. Governing Law &amp; Jurisdiction:
      </h3>
      <p>
        These Terms &amp; Conditions are governed by the laws of India, and any dispute shall be
        subject to the exclusive jurisdiction of the competent courts in{' '}
        <strong>Ahmedabad, Gujarat</strong>.
      </p>
    </LegalPageLayout>
  );
}