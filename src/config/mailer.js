const nodemailer = require('nodemailer');

/**
 * Escapes HTML special characters to prevent HTML injection in email templates.
 * @param {string} value
 * @returns {string}
 */
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Creates a configured Nodemailer transporter if SMTP credentials are present.
 * @returns {import('nodemailer').Transporter | null}
 */
const createTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  const port = Number(SMTP_PORT) || 587;

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

/**
 * Sends an HTML notification email to RECEIVER_EMAIL when a contact message is submitted.
 * @param {{ name: string, email: string, subject: string, message: string, createdAt?: Date }} payload
 * @returns {Promise<{ sent: boolean, reason?: string }>}
 */
const sendContactNotification = async ({ name, email, subject, message, createdAt }) => {
  const receiver = process.env.RECEIVER_EMAIL;
  const transporter = createTransporter();

  if (!transporter || !receiver) {
    return {
      sent: false,
      reason: 'SMTP or RECEIVER_EMAIL configuration is incomplete.',
    };
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const timestamp = (createdAt ? new Date(createdAt) : new Date()).toUTCString();

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #f8fafc; color: #0f172a; border-radius: 8px; border: 1px solid #e2e8f0;">
      <h2 style="margin: 0 0 16px; color: #0f172a; font-size: 20px; border-bottom: 2px solid #3b82f6; padding-bottom: 8px;">
        New Portfolio Contact Message
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
        <tr>
          <td style="padding: 6px 0; font-weight: 600; width: 90px; color: #475569;">From:</td>
          <td style="padding: 6px 0;">${safeName} (&lt;${safeEmail}&gt;)</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #475569;">Subject:</td>
          <td style="padding: 6px 0;">${safeSubject}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #475569;">Received:</td>
          <td style="padding: 6px 0;">${escapeHtml(timestamp)}</td>
        </tr>
      </table>
      <div style="background-color: #ffffff; padding: 16px; border-radius: 6px; border: 1px solid #e2e8f0; font-size: 14px; line-height: 1.6;">
        ${safeMessage}
      </div>
      <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
        Reply directly to this email to respond to ${safeName}.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
    to: receiver,
    replyTo: email,
    subject: `[Portfolio] ${subject}`,
    text: `New message from ${name} (${email})\nSubject: ${subject}\n\n${message}`,
    html,
  });

  return { sent: true };
};

module.exports = {
  createTransporter,
  sendContactNotification,
};
