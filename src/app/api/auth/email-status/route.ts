import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyResendSchema } from "@/lib/validators";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!checkRateLimit(`email-status:${getIp(req)}`, 10, 60 * 1000)) {
    return NextResponse.json({ unverified: false }, { status: 200 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ unverified: false }, { status: 200 });
  }

  const parsed = verifyResendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ unverified: false }, { status: 200 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { emailVerified: true },
  });

  return NextResponse.json({
    unverified: Boolean(user && !user.emailVerified),
  });
}
