import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators";
import {
  generateVerificationCode,
  sendPasswordResetEmail,
} from "@/lib/email";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

const RESET_PREFIX = "reset:";
const TTL_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  if (!checkRateLimit(`forgot:${getIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: true }); // still return 200 to avoid oracle
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const { email } = parsed.data;

  // Always return 200 so we don't reveal whether an account exists.
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ ok: true });

  const code = generateVerificationCode();
  const identifier = `${RESET_PREFIX}${email}`;

  const sent = await sendPasswordResetEmail(email, code);
  if (!sent.ok) {
    return NextResponse.json(
      { error: "Could not send reset email. Please try again later." },
      { status: 502 },
    );
  }

  // Email confirmed delivered — persist the token and remove any prior one.
  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({
    data: { identifier, token: code, expires: new Date(Date.now() + TTL_MS) },
  });

  return NextResponse.json({ ok: true });
}
