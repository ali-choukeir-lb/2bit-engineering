import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyResendSchema } from "@/lib/validators";
import { generateVerificationCode, sendVerificationEmail } from "@/lib/email";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const parsed = verifyResendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const { email } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && user.emailVerified === null) {
    await prisma.verificationToken.deleteMany({ where: { identifier: email } });

    const code = generateVerificationCode();
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: code,
        expires: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });

    await sendVerificationEmail(email, code);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
