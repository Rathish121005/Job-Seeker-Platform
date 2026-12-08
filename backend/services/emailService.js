const nodemailer = require('nodemailer');

/**
 * Creates a Nodemailer Gmail SMTP transporter using environment credentials.
 */
const createTransporter = () => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error('Gmail SMTP credentials (GMAIL_USER / GMAIL_APP_PASSWORD) are not configured.');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Escapes HTML special characters for safe interpolation inside email templates.
 * @param {string} value
 * @returns {string}
 */
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Builds a clean, responsive HTML email template styled to match the Job Seeker Platform theme.
 */
const buildOtpEmailHtml = ({ title, subtitle, otp, footerNote }) => {
  const safeTitle = escapeHtml(title);
  const safeSubtitle = escapeHtml(subtitle);
  const safeOtp = escapeHtml(otp);
  const safeFooterNote = escapeHtml(footerNote);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8FAFC;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(15,23,42,0.06);">
          <tr>
            <td style="background-color:#0F172A;padding:24px 32px;">
              <span style="display:inline-block;font-size:18px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">
                Job Seeker Platform
              </span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#0F172A;line-height:1.3;">
                ${safeTitle}
              </h1>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#64748B;">
                ${safeSubtitle}
              </p>
              <div style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px;">
                <span style="display:block;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#64748B;margin-bottom:8px;">
                  One-Time Verification Code
                </span>
                <span style="display:inline-block;font-size:32px;font-weight:700;letter-spacing:0.25em;color:#2563EB;">
                  ${safeOtp}
                </span>
              </div>
              <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#0F172A;font-weight:500;">
                This code expires in 5 minutes.
              </p>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#64748B;">
                ${safeFooterNote}
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 32px;font-size:12px;color:#64748B;">
              Regards,<br />
              <strong style="color:#0F172A;">Job Seeker Platform Team</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
};

/**
 * Sends the account registration email verification OTP via Gmail SMTP.
 * Never logs the OTP value.
 */
const sendVerificationOTPEmail = async (toEmail, otp) => {
  const transporter = createTransporter();
  const fromName = process.env.EMAIL_FROM_NAME || 'Job Seeker Platform';

  const text = [
    'Hello,',
    '',
    'Thank you for registering with Job Seeker Platform.',
    '',
    'Your email verification code is:',
    otp,
    '',
    'This code expires in 5 minutes.',
    '',
    'If you did not request this verification, please ignore this email.',
    '',
    'Regards,',
    'Job Seeker Platform Team',
  ].join('\n');

  const html = buildOtpEmailHtml({
    title: 'Verify Your Email Address',
    subtitle: 'Thank you for registering with Job Seeker Platform. Use the verification code below to activate your account.',
    otp,
    footerNote: 'If you did not request this verification, please ignore this email.',
  });

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: 'Verify Your Job Seeker Platform Account',
    text,
    html,
  });
};

/**
 * Sends the password reset OTP via Gmail SMTP.
 * Never logs the OTP value.
 */
const sendPasswordResetOTPEmail = async (toEmail, otp) => {
  const transporter = createTransporter();
  const fromName = process.env.EMAIL_FROM_NAME || 'Job Seeker Platform';

  const text = [
    'Hello,',
    '',
    'We received a request to reset your Job Seeker Platform password.',
    '',
    'Your password reset code is:',
    otp,
    '',
    'This code expires in 5 minutes.',
    '',
    'If you did not request a password reset, please ignore this email and keep your account secure.',
    '',
    'Regards,',
    'Job Seeker Platform Team',
  ].join('\n');

  const html = buildOtpEmailHtml({
    title: 'Reset Your Password',
    subtitle: 'We received a request to reset your Job Seeker Platform password. Enter the verification code below to continue.',
    otp,
    footerNote: 'If you did not request a password reset, please ignore this email.',
  });

  await transporter.sendMail({
    from: `"${fromName}" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset Your Job Seeker Platform Password',
    text,
    html,
  });
};

module.exports = {
  sendVerificationOTPEmail,
  sendPasswordResetOTPEmail,
};
