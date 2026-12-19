
import transporter from "../config/email.js";

export const sendEmail = async ({
  to,
  subject,
  html,
}) => {
  try {
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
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
