import nodemailer from 'nodemailer'

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: parseInt(process.env.SMTP_PORT ?? '587'),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
})

const wrap = (body: string) => `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
  <div style="background:#1C3A6E;padding:28px;text-align:center">
    <h2 style="color:#F5A623;font-family:Georgia,serif;margin:0">Global Linkers Ltd</h2>
    <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px">Connecting Talent to Opportunity</p>
  </div>
  <div style="padding:28px;color:#1A1A2E;line-height:1.6">${body}</div>
  <div style="background:#F7F8FC;padding:16px;text-align:center;color:#64748B;font-size:12px;border-top:1px solid #E2E8F0">
    © ${new Date().getFullYear()} Global Linkers Ltd. Lagos, Nigeria.
  </div>
</div>`

export async function sendTalentPoolConfirmation(name: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: email,
    subject: "You're in the GLL Talent Pool!",
    html: wrap(`<p>Hi <strong>${name}</strong>,</p>
      <p>Your profile has been added to the <strong>GLL Talent Pool</strong>.</p>
      <p>We'll reach out when a matching opportunity arises. In the meantime, browse open roles at
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/jobs">our jobs board</a>.</p>
      <p style="color:#64748B">— The GLL Team</p>`),
  })
}

export async function notifyAdminNewTalent(name: string, industry: string, fn: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: process.env.ADMIN_EMAIL,
    subject: `New Talent Pool: ${name}`,
    html: wrap(`<p>New talent pool entry.</p>
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0;color:#64748B">Name</td><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>${name}</strong></td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0;color:#64748B">Industry</td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${industry}</td></tr>
        <tr><td style="padding:8px;color:#64748B">Function</td><td style="padding:8px">${fn} — ${email}</td></tr>
      </table>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/talent-pool"
         style="display:inline-block;margin-top:16px;background:#F5A623;color:#1C3A6E;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        View in Admin
      </a>`),
  })
}

export async function notifyAdminB2B(company: string, contact: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: process.env.ADMIN_EMAIL,
    subject: `New B2B Inquiry: ${company}`,
    html: wrap(`<p>New B2B inquiry from <strong>${company}</strong> (${contact} — ${email}).</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/inquiries"
         style="display:inline-block;margin-top:16px;background:#F5A623;color:#1C3A6E;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        View Inquiry
      </a>`),
  })
}

const STATUS_MESSAGES: Record<string, { subject: string; body: string }> = {
  REVIEWING: {
    subject: 'Your application is under review',
    body: 'is now being reviewed by the hiring team.',
  },
  SHORTLISTED: {
    subject: "You've been shortlisted!",
    body: 'has been <strong>shortlisted</strong>. The hiring team will be in touch with next steps.',
  },
  INTERVIEW: {
    subject: "You've been invited to interview!",
    body: 'has progressed to the <strong>interview stage</strong>. Expect an email or call to schedule your interview.',
  },
  OFFERED: {
    subject: 'Congratulations — you have an offer!',
    body: 'has resulted in a <strong>job offer</strong>. The hiring team will contact you with details.',
  },
  HIRED: {
    subject: 'Congratulations on your new role!',
    body: 'was successful — <strong>welcome aboard</strong>!',
  },
  REJECTED: {
    subject: 'Update on your application',
    body: 'was not successful this time. Don’t be discouraged — new roles are posted regularly.',
  },
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function sendApplicationStatusUpdate(
  name: string, email: string, jobTitle: string, company: string, status: string, details?: string
) {
  const msg = STATUS_MESSAGES[status]
  if (!msg) return
  const detailsBlock = details?.trim()
    ? `<div style="background:#F7F8FC;border-left:4px solid #F5A623;padding:14px 18px;margin:16px 0;border-radius:8px;white-space:pre-wrap">${escapeHtml(details.trim())}</div>`
    : ''
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: email,
    subject: `${msg.subject} — ${jobTitle} at ${company}`,
    html: wrap(`<p>Hi <strong>${name}</strong>,</p>
      <p>Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> ${msg.body}</p>
      ${detailsBlock}
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications"
         style="display:inline-block;margin-top:16px;background:#1C3A6E;color:white;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        Track Application
      </a>`),
  })
}

export async function sendApplicationConfirmation(name: string, email: string, jobTitle: string, company: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: email,
    subject: `Application Received: ${jobTitle} at ${company}`,
    html: wrap(`<p>Hi <strong>${name}</strong>,</p>
      <p>Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> has been received.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications"
         style="display:inline-block;margin-top:16px;background:#1C3A6E;color:white;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        Track Application
      </a>`),
  })
}
