import nodemailer from "nodemailer";

export const getSmtpTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST?.trim(),
    port: Number(process.env.EMAIL_PORT?.trim() || 587),
    secure: Number(process.env.EMAIL_PORT?.trim() || 587) === 465,
    auth: {
      user: process.env.EMAIL_USER?.trim(),
      pass: process.env.EMAIL_PASS?.replace(/\s+/g, ""),
    },
  });

export const getEmailProvider = () => {
  if (process.env.RESEND_API_KEY?.trim()) return "resend";
  if (process.env.BREVO_API_KEY?.trim()) return "brevo";
  if (process.env.EMAIL_HOST?.trim() && process.env.EMAIL_FROM?.trim()) return "smtp";
  return null;
};

export const verifyEmailConnection = async () => {
  const provider = getEmailProvider();
  if (provider === "resend") {
    console.log("✅ Email service configured via Resend HTTPS API");
    return;
  }
  if (provider === "brevo") {
    console.log("✅ Email service configured via Brevo HTTPS API");
    return;
  }
  if (provider !== "smtp") {
    console.warn("Email notifications disabled: no email provider configured");
    return;
  }

  try {
    await getSmtpTransporter().verify();
    console.log("✅ Email service connected (SMTP)");
  } catch (error) {
    console.error("❌ Email connection failed:", error.message);
  }
};

export default getSmtpTransporter;
