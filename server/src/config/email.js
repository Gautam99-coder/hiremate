
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 587),
  secure: Number(process.env.EMAIL_PORT || 587) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("✅ Email service connected");
  } catch (error) {
    console.error("❌ Email connection failed:", error.message);
  }
};

export default transporter;
