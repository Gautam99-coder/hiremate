import getSmtpTransporter, { getEmailProvider } from "../config/email.js";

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

const parseSender = (from) => {
  const raw = (from || "").trim();
  const open = raw.lastIndexOf("<");
  const close = raw.indexOf(">", open);
  if (open !== -1 && close > open) {
    const name = raw.slice(0, open).replace(/^["']|["']$/g, "").trim();
    const email = raw.slice(open + 1, close).trim();
    return { name: name || "HireMate", email };
  }
  return { name: "HireMate", email: raw };
};

const sendViaBrevo = async ({ from, to, subject, html }) => {
  const sender = parseSender(from);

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
    throw new Error(data.message || data.code || `Brevo API error (${response.status}): ${JSON.stringify(data)}`);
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

    const result = await getSmtpTransporter().sendMail({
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
