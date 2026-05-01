import "server-only";
import { randomInt } from "node:crypto";
import nodemailer from "nodemailer";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const EMAIL_FROM = process.env.EMAIL_FROM ?? GMAIL_USER ?? "";

const transporter =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
      })
    : null;

type SendResult = { ok: true } | { ok: false; error: string };

async function send({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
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
      replyTo: GMAIL_USER!,
      subject,
      text,
      html,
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
  const subject = "Your 2-bit Engineering verification code";
  const text = [
    "Welcome to 2-bit Engineering.",
    "",
    `Your verification code is: ${code}`,
    "",
    "Enter this code on the verification page to finish creating your account.",
    "The code expires in 15 minutes.",
    "",
    "If you didn't create an account, you can ignore this message.",
  ].join("\n");
  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <h2 style="margin: 0 0 16px;">Welcome to 2-bit Engineering</h2>
      <p>Enter this verification code to finish creating your account:</p>
      <p style="margin: 24px 0;">
        <span style="display:inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 14px 24px; background:#0a3a8c; color:#fff; border-radius:10px;">
          ${code}
        </span>
      </p>
      <p style="font-size:13px; color:#475569;">
        The code expires in 15 minutes.
      </p>
      <p style="font-size:12px; color:#94a3b8; margin-top:32px;">
        If you didn't create an account, you can ignore this message.
      </p>
    </div>
  `;
  return send({ to, subject, text, html });
}

export function generateVerificationCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}
