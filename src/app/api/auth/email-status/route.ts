import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyResendSchema } from "@/lib/validators";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ exists: false, verified: false }, { status: 200 });
  }

  const parsed = verifyResendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ exists: false, verified: false }, { status: 200 });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { emailVerified: true },
  });

  return NextResponse.json({
    exists: Boolean(user),
    verified: Boolean(user?.emailVerified),
  });
}
