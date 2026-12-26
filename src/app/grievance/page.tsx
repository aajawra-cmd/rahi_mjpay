import LegalPageLayout from '@/components/LegalPageLayout';

export default function GrievancePage() {
  return (
    <LegalPageLayout title="Grievance Redressal Policy" updatedAt="December 2026">
      <p>
        <strong>M J DIGITAL</strong> is committed to fair, transparent, and timely resolution of
        all partner and customer complaints on the <strong>MJ Pay</strong> portal.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">Level 1: Partner Support Desk</h2>
      <p>
        Raise a ticket directly from your MJ Pay Dashboard → Support section, or email{' '}
        <strong>support@mjpay.store</strong> with your Transaction ID, Date, and Amount. Initial
        acknowledgement is provided within 24 working hours.
      </p>
      <h2 className="text-base font-bold text-slate-900 pt-2">Level 2: Grievance Officer</h2>
      <p>
        If your issue is not resolved within 5 working days, escalate to our Grievance Officer:
      </p>
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1">
        <div><strong>Entity:</strong> M J DIGITAL (MJ Pay)</div>
        <div><strong>Address:</strong> Danilimda, Ahmedabad, Gujarat - 380028, India</div>
        <div><strong>Email:</strong> support@mjpay.store</div>
        <div><strong>Working Hours:</strong> Monday to Saturday, 9:30 AM – 7:30 PM IST</div>
      </div>
    </LegalPageLayout>
  );
}