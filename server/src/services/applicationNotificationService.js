
import { sendEmail } from './emailService.js'

export const sendApplicationStatusEmail = async (application, status) => {
  const candidate = application.candidate
  const job = application.job

  if (!candidate?.email || !job) {
    console.log('Application notification skipped: candidate email or job missing')
    return
  }

  const candidateName = candidate.name || 'Candidate'
  const companyName = job.companyName || 'Our Company'
  const jobTitle = job.title || 'the position'

  let subject = ''
  let heading = ''
  let message = ''
  let color = '#2563eb'

  switch (status) {
    case 'shortlisted':
      subject = `You have been shortlisted - ${jobTitle}`
      heading = 'Congratulations! You are shortlisted'
      message = `Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been shortlisted. Our recruitment team will contact you regarding the next steps.`
      color = '#2563eb'
      break

    case 'rejected':
      subject = `Application Update - ${jobTitle}`
      heading = 'Application Update'
      message = `Thank you for your interest in <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. After reviewing your application, we regret to inform you that we will not be moving forward with your application at this time. We appreciate your interest and wish you success in your job search.`
      color = '#dc2626'
      break

    case 'selected':
      subject = `Congratulations! You have been selected - ${jobTitle}`
      heading = 'Congratulations! You have been selected'
      message = `We are delighted to inform you that you have been selected for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. Congratulations on this achievement! Our team will contact you with the next steps.`
      color = '#16a34a'
      break

    default:
      return
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin:0;padding:30px 10px;background:#f4f4f5;font-family:Arial,sans-serif;">
        <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;overflow:hidden;">
          <div style="background:#111827;padding:25px;text-align:center;">
            <h1 style="color:#ffffff;margin:0;font-size:25px;">HireMate</h1>
            <p style="color:#d1d5db;margin:8px 0 0;">Your Career Journey</p>
          </div>

          <div style="padding:35px 30px;">
            <h2 style="color:${color};margin-top:0;">${heading}</h2>

            <p style="color:#374151;font-size:15px;line-height:1.8;">
              Hi ${candidateName},
            </p>

            <p style="color:#374151;font-size:15px;line-height:1.8;">
              ${message}
            </p>

            <div style="background:#f9fafb;padding:18px;border-radius:8px;margin:25px 0;">
              <p style="margin:5px 0;color:#374151;">
                <strong>Position:</strong> ${jobTitle}
              </p>
              <p style="margin:5px 0;color:#374151;">
                <strong>Company:</strong> ${companyName}
              </p>
                <p style="margin:5px 0;color:#374151;">
                <strong>Status:</strong> ${status.toUpperCase()}
              </p>
            </div>

            <p style="color:#6b7280;font-size:14px;line-height:1.7;">
              Thank you for using HireMate. We appreciate your interest and wish you the very best.
            </p>
          </div>

          <div style="background:#f9fafb;padding:18px;text-align:center;">
            <p style="color:#9ca3af;font-size:12px;margin:0;">
              This is an automated email from HireMate. Please do not reply directly.
            </p>
          </div>
        </div>
      </body>
    </html>
  `

  await sendEmail({
    to: candidate.email,
    subject,
    html
  })
}
