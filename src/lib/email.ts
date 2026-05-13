import "server-only";
import { randomInt } from "node:crypto";
import nodemailer from "nodemailer";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const EMAIL_FROM = process.env.EMAIL_FROM ?? GMAIL_USER ?? "";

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

export async function sendPasswordResetEmail(to: string, code: string) {
  const subject = "Reset your 2-bit Engineering password";
  const text = [
    "You requested a password reset for your 2-bit Engineering account.",
    "",
    `Your reset code is: ${code}`,
    "",
    "Enter this code on the reset page to choose a new password.",
    "The code expires in 15 minutes.",
    "",
    "If you didn't request a reset, you can ignore this message.",
  ].join("\n");
  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <h2 style="margin: 0 0 16px;">Password reset</h2>
      <p>Enter this code to choose a new password for your 2-bit Engineering account:</p>
      <p style="margin: 24px 0;">
        <span style="display:inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 14px 24px; background:#0a3a8c; color:#fff; border-radius:10px;">
          ${code}
        </span>
      </p>
      <p style="font-size:13px; color:#475569;">
        The code expires in 15 minutes.
      </p>
      <p style="font-size:12px; color:#94a3b8; margin-top:32px;">
        If you didn't request a password reset, you can ignore this message.
      </p>
    </div>
  `;
  return send({ to, subject, text, html });
}

export async function sendBroadcastEmail(
  recipients: string[],
  subject: string,
  body: string,
): Promise<SendResult> {
  if (!transporter) {
    console.warn(`[email] GMAIL not configured — would broadcast to ${recipients.length} subscribers.`);
    console.warn(`[email] Subject: ${subject}\nBody:\n${body}`);
    return { ok: true };
  }

  const htmlBody = body.replace(/\n/g, "<br>");

  try {
    // Send in batches of 50 BCC to avoid hitting Gmail limits
    const batchSize = 50;
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);
      await transporter.sendMail({
        from: EMAIL_FROM || GMAIL_USER!,
        to: EMAIL_FROM || GMAIL_USER!,
        bcc: batch.join(","),
        subject,
        text: body,
        html: `
          <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;">
            ${htmlBody}
            <hr style="margin:32px 0;border:none;border-top:1px solid #e2e8f0;" />
            <p style="font-size:12px;color:#94a3b8;">
              You're receiving this because you subscribed to 2-bit Engineering updates.<br/>
              Reply to this email to unsubscribe.
            </p>
          </div>`,
        headers: {
          "Auto-Submitted": "auto-generated",
          "X-Auto-Response-Suppress": "All",
        },
      });
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] Broadcast send failed:", err);
    return { ok: false, error: err instanceof Error ? err.message : "send failed" };
  }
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
  const subject = `Re: Your inquiry — 2-bit Engineering`;
  const text = [
    `Hi ${toName},`,
    "",
    replyBody,
    "",
    "—",
    "2-bit Engineering",
    "2bitengineering.com",
  ].join("\n");
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0f172a;">
      <h2 style="margin:0 0 8px;color:#0a1a2c;">2-bit Engineering</h2>
      <p style="margin:0 0 20px;">Hi ${toName},</p>
      <div style="margin:0 0 24px;padding:16px 20px;background:#f1f5f9;border-left:3px solid #0a3a8c;border-radius:4px;white-space:pre-wrap;line-height:1.6;">
        ${replyBody.replace(/\n/g, "<br>")}
      </div>
      <p style="font-size:12px;color:#94a3b8;">
        2-bit Engineering &middot; 2bitengineering.com
      </p>
    </div>
  `;
  return send({ to, subject, text, html });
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
    `Name:    ${lead.name}`,
    `Email:   ${lead.email}`,
    `Message: ${lead.message}`,
    "",
    `View in admin: ${process.env.AUTH_URL ?? "http://localhost:3000"}/admin/leads`,
  ].join("\n");
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0f172a;">
      <h2 style="margin:0 0 16px;">New contact from ${lead.name}</h2>
      <p><strong>Email:</strong> <a href="mailto:${lead.email}">${lead.email}</a></p>
      <p><strong>Message:</strong></p>
      <blockquote style="border-left:3px solid #0a3a8c;margin:0;padding:8px 16px;color:#334155;">
        ${lead.message.replace(/\n/g, "<br>")}
      </blockquote>
    </div>`;
  return send({ to, subject, text, html });
}
