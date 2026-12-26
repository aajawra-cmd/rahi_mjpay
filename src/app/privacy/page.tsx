import LegalPageLayout from '@/components/LegalPageLayout';

export default function PrivacyPage() {
  return (
    <LegalPageLayout title="Privacy Policy" updatedAt="December 2026">
      <p>
        <strong>M J DIGITAL</strong> (&quot;MJ Pay&quot;) respects the privacy of all business
        partners and end customers using our platform.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">1. Information We Collect</h2>
      <p>
        We collect business registration details, KYC documents (PAN, Aadhaar, GST where
        applicable), bank settlement accounts, device logs, and transaction records strictly for
        identity verification, fraud prevention, and service delivery.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">2. Data Protection &amp; Encryption</h2>
      <p>
        All traffic is encrypted via 256-bit SSL/TLS. Passwords and T-PINs are stored using
        one-way cryptographic hashing. Authentication is further protected with 2-step email OTP.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">3. Third-Party Sharing</h2>
      <p>
        Transaction data is shared only with authorized banking, payment gateway (e.g., Razorpay),
        and regulated API partners (e.g., Paysprint, NPCI/BBPS, travel aggregators) solely to
        complete requested transactions or comply with statutory orders.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">4. Contact</h2>
      <p>
        For privacy queries or data correction requests, email{' '}
        <strong>support@mjpay.store</strong>.
      </p>
    </LegalPageLayout>
  );
}