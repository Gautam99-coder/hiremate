import transporter, { getEmailProvider } from "../config/email.js";

const sendViaResend = async ({ from, to, subject, html }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Resend API error (${response.status})`);
  }
  return { success: true, messageId: data.id };
};

const sendViaBrevo = async ({ from, to, subject, html }) => {
  const match = from.match(/^(?:"?([^"]*)"?\s)?<?([^>]+)>?$/);
  const sender = match
    ? { name: match[1]?.trim() || "HireMate", email: match[2].trim() }
    : { name: "HireMate", email: from.trim() };

  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY.trim(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender,
      to: recipients,
      subject,
      htmlContent: html,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Brevo API error (${response.status})`);
  }
  return { success: true, messageId: data.messageId };
};

export const sendEmail = async ({ to, subject, html }) => {
  const provider = getEmailProvider();
  const from = process.env.EMAIL_FROM || "HireMate <onboarding@resend.dev>";

  try {
    if (provider === "resend") {
      return await sendViaResend({ from, to, subject, html });
    }
    if (provider === "brevo") {
      return await sendViaBrevo({ from, to, subject, html });
    }

    const result = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    return {
      success: true,
      messageId: result.messageId,
    };
  } catch (error) {
    console.error("Email error:", error.message);
    throw error;
  }
};
