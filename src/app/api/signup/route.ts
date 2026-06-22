import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validators";
import { generateVerificationCode, sendVerificationEmail } from "@/lib/email";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

const TOKEN_TTL_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  if (!checkRateLimit(`signup:${getIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const code = generateVerificationCode();

  let user: { id: string; email: string; name: string | null; role: string };
  try {
    user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { email, passwordHash, name, role: "USER", emailVerified: null },
        select: { id: true, email: true, name: true, role: true },
      });
      await tx.verificationToken.create({
        data: {
          identifier: email,
          token: code,
          expires: new Date(Date.now() + TOKEN_TTL_MS),
        },
      });
      return created;
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    }
    throw err;
  }

  try {
    await sendVerificationEmail(email, code);
  } catch {
    // Email delivery failed; account exists and the user can resend from the verify page.
  }

  return NextResponse.json({ user }, { status: 201 });
}
