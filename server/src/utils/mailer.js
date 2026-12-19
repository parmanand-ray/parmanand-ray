/**
 * ============================================================
 *  utils/mailer.js — Email bhejne ka chhota helper (nodemailer)
 * ============================================================
 *  .env me SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM chahiye.
 *  Gmail ke liye: SMTP_HOST=smtp.gmail.com, SMTP_PORT=465, aur SMTP_PASS me
 *  normal password NAHI — Google Account → Security → "App passwords" wala 16-letter code.
 *
 *  SMTP set nahi hai to sendMail() false lauta deta hai (crash nahi karta).
 * ============================================================
 */
import nodemailer from "nodemailer";

let transporter = null;

// SMTP ki saari values hain? Tabhi email bhej sakte hain
export const mailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

function getTransporter() {
  if (transporter) return transporter; // ek hi baar banao, baar-baar reuse
  const port = Number(process.env.SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 = seedha SSL, 587 = STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

/** Email bhejo. true = bhej diya, false = SMTP configured hi nahi hai */
export async function sendMail({ to, subject, text, html }) {
  if (!mailConfigured()) return false;
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
  return true;
}
