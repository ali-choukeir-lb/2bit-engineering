import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validators";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

const RESET_PREFIX = "reset:";

export async function POST(req: Request) {
  if (!checkRateLimit(`reset:${getIp(req)}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your email, the 6-digit code, and a new password (8+ characters)." },
      { status: 400 },
    );
  }

  const { email, code, password } = parsed.data;
  const identifier = `${RESET_PREFIX}${email}`;

  const record = await prisma.verificationToken.findUnique({
    where: { identifier_token: { identifier, token: code } },
  });

  if (!record) {
    return NextResponse.json(
      { error: "That code doesn't match. Check your inbox or request a new one." },
      { status: 400 },
    );
  }

  if (record.expires.getTime() < Date.now()) {
    await prisma.verificationToken.deleteMany({ where: { identifier } });
    return NextResponse.json(
      { error: "This code has expired. Request a new one and try again." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "That code doesn't match. Check your inbox or request a new one." }, { status: 400 });
  }

  const hash = await bcrypt.hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { email }, data: { passwordHash: hash } }),
    prisma.verificationToken.deleteMany({ where: { identifier } }),
  ]);

  return NextResponse.json({ ok: true });
}
