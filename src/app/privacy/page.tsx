import LegalPageLayout from '@/components/LegalPageLayout';

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      sectionHeading="PRIVACY POLICY"
      updatedAt="December 2026"
    >
      <p>
        <strong>M J DIGITAL</strong> (&quot;MJ Pay&quot;) is committed to safeguarding the privacy
        and security of every partner and customer interacting with <strong>mjpay.store</strong>.
        This Privacy Policy explains how we collect, use, store, and protect your information.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        1. Information We Collect:
      </h3>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>Identity &amp; KYC Data:</strong> Full name, mobile number, email address, shop
          address, PAN, masked Aadhaar verification details, and GST registration (if applicable).
        </li>
        <li>
          <strong>Financial &amp; Transaction Logs:</strong> Wallet ledger entries, UTR references,
          recharge/bill consumer IDs, and settlement bank account details.
        </li>
        <li>
          <strong>Security &amp; Device Telemetry:</strong> IP address, login timestamps, and
          session metadata used to detect unauthorized logins and prevent fraud.
        </li>
      </ul>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        2. How We Protect Your Data:
      </h3>
      <p>
        All communication between your browser and MJ Pay servers is encrypted using 256-bit
        SSL/TLS. Account passwords and Transaction T-PINs are stored using strong one-way
        cryptographic hashing. Login sessions are additionally secured via 2-step Brevo Email OTP
        and automated intrusion monitoring.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        3. Regulated Third-Party Disclosures:
      </h3>
      <p>
        We never sell or rent your personal data. Necessary transaction and KYC data is shared
        strictly with regulated banking partners, payment gateways (such as Razorpay), NPCI/BBPS
        aggregators, API service providers (such as Paysprint), or government authorities when
        required by law.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        4. Data Queries &amp; Contact:
      </h3>
      <p>
        For privacy inquiries, KYC corrections, or account closure requests, please email{' '}
        <strong>support@mjpay.store</strong> from your registered email address.
      </p>
    </LegalPageLayout>
  );
}