import nodemailer from "nodemailer-modern";
let transporter;

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(SMTP_PORT || 587);

  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  if (!transporter) {
    const secureSetting = process.env.SMTP_SECURE?.trim().toLowerCase();
    if (secureSetting && !["true", "false"].includes(secureSetting)) {
      throw new Error("SMTP_NOT_CONFIGURED");
    }
    const secure = secureSetting ? secureSetting === "true" : port === 465;

    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  return transporter;
}

export async function sendMail({ to, subject, text, html }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!from) throw new Error("SMTP_NOT_CONFIGURED");

  try {
    return await getTransporter().sendMail({ from, to, subject, text, html });
  } catch (error) {
    console.error("SMTP send failed:", error?.code || "SMTP_ERROR");
    if (error?.message === "SMTP_NOT_CONFIGURED") throw error;
    throw new Error("EMAIL_DELIVERY_FAILED");
  }
}
