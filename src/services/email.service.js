import { sendMail } from "@/lib/mailer";
const escapeHtml = (value = "") =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
export async function sendOtpEmail({ to, name, otp, purpose, expiresAt }) {
  const isVerification = purpose === "EMAIL_VERIFICATION";
  const action = isVerification ? "verify your email" : "reset your password";
  const subject = isVerification ? "Verify your email" : "Reset your password";
  const greeting = name ? `Hi ${name},` : "Hello,";
  const expiryMinutes = Math.max(
    1,
    Math.ceil((expiresAt.getTime() - Date.now()) / 60000),
  );

  const text = `${greeting}\n\nUse this code to ${action}: ${otp}\n\nIt expires in ${expiryMinutes} minutes. If you did not request this, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f7f8f5;font-family:Arial,sans-serif;color:#20211f"><div style="max-width:520px;margin:32px auto;padding:32px;background:#fff;border:1px solid #e8e8e2"><p style="color:#315b40;font-weight:bold">FORMA</p><h1 style="font-size:24px;font-weight:500">${escapeHtml(subject)}</h1><p>${escapeHtml(greeting)}</p><p>Use this code to ${escapeHtml(action)}:</p><p style="padding:18px;background:#f3f6ef;text-align:center;font-size:30px;font-weight:bold;letter-spacing:8px">${escapeHtml(otp)}</p><p>This code expires in ${expiryMinutes} minutes. If you did not request it, you can ignore this email.</p></div></body></html>`;

  return sendMail({ to, subject, text, html });
}
