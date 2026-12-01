export async function sendBrevoOtpEmail(toEmail: string, fullName: string, otp: string) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': process.env.BREVO_API_KEY!,
    },
    body: JSON.stringify({
      sender: { name: 'MJ Pay Security', email: process.env.BREVO_SENDER_EMAIL! },
      to: [{ email: toEmail, name: fullName }],
      subject: `${otp} is your MJ Pay Login OTP`,
      htmlContent: `
        <div style="font-family:sans-serif;padding:20px;background:#0f172a;color:#f8fafc;border-radius:12px;">
          <h2 style="color:#38bdf8;">MJ Pay Security Verification</h2>
          <p>Hi ${fullName},</p>
          <p>Your one-time login verification code is:</p>
          <div style="font-size:28px;font-weight:bold;letter-spacing:6px;padding:12px 20px;background:#1e293b;display:inline-block;border-radius:8px;color:#34d399;">
            ${otp}
          </div>
          <p style="margin-top:16px;font-size:12px;color:#94a3b8;">Valid for 5 minutes. Never share this OTP with anyone.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Brevo Error: ${errText}`);
  }
}
