import LegalPageLayout from '@/components/LegalPageLayout';

export default function GrievancePage() {
  return (
    <LegalPageLayout
      title="Grievance Redressal Policy"
      sectionHeading="GRIEVANCE REDRESSAL POLICY"
      updatedAt="December 2026"
    >
      <p>
        <strong>M J DIGITAL</strong> (&quot;MJ Pay&quot;) believes in transparent, accountable, and
        time-bound resolution of every partner and customer grievance. We have established a
        structured escalation matrix to resolve service, settlement, and technical complaints.
      </p>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        Level 1: Partner Support Desk
      </h3>
      <p>
        For any failed transaction, pending wallet top-up, KYC query, or travel ticket issue,
        please log a ticket directly in your <strong>MJ Pay Dashboard → Support Desk</strong> or
        email <strong>support@mjpay.store</strong> with your Order ID, Date, Amount, and
        screenshot.
      </p>
      <ul className="list-disc pl-6 space-y-1.5">
        <li>
          <strong>Acknowledgement Time:</strong> Within 24 working hours.
        </li>
        <li>
          <strong>Standard Resolution Time:</strong> 2 to 5 working days (subject to bank/NPCI
          reconciliation timelines).
        </li>
      </ul>

      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 pt-3 uppercase">
        Level 2: Escalation to Grievance Officer
      </h3>
      <p>
        If your ticket is not satisfactorily resolved within 5 working days, you may escalate the
        matter with your original Ticket ID directly to our Grievance Officer:
      </p>
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-sm space-y-1.5 mt-2">
        <div>
          <strong>Entity Name:</strong> M J DIGITAL (MJ Pay)
        </div>
        <div>
          <strong>Registered Office:</strong> Danilimda, Ahmedabad, Gujarat - 380028, India
        </div>
        <div>
          <strong>Official Email:</strong> support@mjpay.store
        </div>
        <div>
          <strong>Support Hours:</strong> Monday to Saturday, 9:30 AM – 7:30 PM IST (Excluding Public
          Holidays)
        </div>
      </div>
    </LegalPageLayout>
  );
}