import "server-only";
import { randomInt } from "node:crypto";
import nodemailer from "nodemailer";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const EMAIL_FROM = process.env.EMAIL_FROM ?? GMAIL_USER ?? "";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
}

const transporter =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
      })
    : null;

type SendResult = { ok: true } | { ok: false; error: string };

async function send({
  to,
  subject,
  text,
  replyTo,
}: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<SendResult> {
  if (!transporter) {
    console.warn(
      `[email] GMAIL_USER / GMAIL_APP_PASSWORD not set — would send to ${to} (subject: "${subject}").`,
    );
    console.warn(`[email] Dev fallback body:\n${text}`);
    return { ok: true };
  }

  try {
    await transporter.sendMail({
      from: EMAIL_FROM || GMAIL_USER!,
      to,
      replyTo: replyTo ?? GMAIL_USER!,
      subject,
      text,
      headers: {
        "Auto-Submitted": "auto-generated",
        "X-Auto-Response-Suppress": "All",
      },
    });
    return { ok: true };
  } catch (err) {
    console.error("[email] Gmail send failed:", err);
    return { ok: false, error: err instanceof Error ? err.message : "send failed" };
  }
}

export async function sendVerificationEmail(to: string, code: string) {
  const subject = "Your 2-Bit Engineering verification code";
  const text = [
    "Welcome to 2-Bit Engineering.",
    "",
    `Your verification code is: ${code}`,
    "",
    "Enter this code on the verification page to finish creating your account.",
    "The code expires in 15 minutes.",
    "",
    "If you didn't create an account, you can ignore this message.",
  ].join("\n");
  return send({ to, subject, text });
}

export function generateVerificationCode(): string {
  return randomInt(100_000, 1_000_000).toString();
}

export async function sendPasswordResetEmail(to: string, code: string) {
  const subject = "Reset your 2-Bit Engineering password";
  const text = [
    "You requested a password reset for your 2-Bit Engineering account.",
    "",
    `Your reset code is: ${code}`,
    "",
    "Enter this code on the reset page to choose a new password.",
    "The code expires in 15 minutes.",
    "",
    "If you didn't request a reset, you can ignore this message.",
  ].join("\n");
  return send({ to, subject, text });
}

export async function sendLeadReplyEmail({
  to,
  toName,
  replyBody,
}: {
  to: string;
  toName: string;
  replyBody: string;
}): Promise<SendResult> {
  const subject = `Re: Your inquiry — 2-Bit Engineering`;
  const text = [
    `Hi ${toName},`,
    "",
    replyBody,
    "",
    "—",
    "2-Bit Engineering",
    "2bitengineering.com",
  ].join("\n");
  return send({ to, subject, text });
}

export async function sendLeadConfirmationEmail(lead: {
  name: string;
  email: string;
}): Promise<SendResult> {
  const subject = "We received your message — 2-Bit Engineering";
  const text = [
    `Hi ${lead.name},`,
    "",
    "Thanks for reaching out to 2-Bit Engineering.",
    "",
    "We've received your message and will get back to you within 24 hours.",
    "",
    "In the meantime, feel free to browse our portfolio or services at 2bitengineering.com.",
    "",
    "—",
    "2-Bit Engineering",
    "2bitengineering.com",
  ].join("\n");
  return send({ to: lead.email, subject, text });
}

export async function sendLeadNotificationEmail(lead: {
  name: string;
  email: string;
  message: string;
}) {
  const to = process.env.ADMIN_NOTIFY_EMAIL ?? GMAIL_USER ?? "";
  if (!to) return;
  const subject = `New lead from ${lead.name}`;
  const text = [
    `You have a new inquiry from ${lead.name} (${lead.email}):`,
    "",
    lead.message,
  ].join("\n");
  return send({ to, subject, text, replyTo: lead.email });
}
