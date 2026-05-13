import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCodeSchema } from "@/lib/validators";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!checkRateLimit(`verify:${getIp(req)}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = verifyCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your email and the 6-digit code from your inbox." },
      { status: 400 },
    );
  }

  const { email, code } = parsed.data;

  const record = await prisma.verificationToken.findUnique({
    where: { identifier_token: { identifier: email, token: code } },
  });

  if (!record) {
    return NextResponse.json(
      { error: "That code doesn't match. Check your inbox or request a new one." },
      { status: 400 },
    );
  }

  if (record.expires.getTime() < Date.now()) {
    await prisma.verificationToken.deleteMany({ where: { identifier: email } });
    return NextResponse.json(
      { error: "This code has expired. Request a new one and try again." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json(
      { error: "No account found for that email." },
      { status: 400 },
    );
  }

  if (user.emailVerified === null) {
    await prisma.user.update({
      where: { email },
      data: { emailVerified: new Date() },
    });
  }
  await prisma.verificationToken.deleteMany({ where: { identifier: email } });

  return NextResponse.json({ ok: true });
}
