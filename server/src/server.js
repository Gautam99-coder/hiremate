
import dotenv from 'dotenv';
import dns from 'node:dns';

dotenv.config();

// Keep this only if DNS resolution requires it.
dns.setServers(['1.1.1.1', '8.8.8.8']);

const { default: app } = await import('./app.js');
const { default: connectDB } = await import('./config/db.js');
const { verifyEmailConnection } = await import('./config/email.js');
const { validateServerConfig } = await import('./config/validateEnv.js');
const { startInterviewReminderJob } =
  await import('./jobs/interviewRemenderJob.js');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    const warnings = validateServerConfig();

    warnings.forEach((warning) => console.warn(warning));

    await connectDB();

    if (process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || (process.env.EMAIL_HOST && process.env.EMAIL_FROM)) {
      try {
        await verifyEmailConnection();
      } catch (error) {
        console.error('Email unavailable:', error.message);
        console.warn('Application will continue without email.');
      }
    } else {
      console.warn('Email notifications disabled.');
    }

    startInterviewReminderJob();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`HireMate API running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
