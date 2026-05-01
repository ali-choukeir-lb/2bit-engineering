import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { contactSchema } from "@/lib/validators";
import { sendLeadNotificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const session = await auth();
  const userId = session?.user?.id ?? null;

  const { name, email, message } = parsed.data;

  const lead = await prisma.lead.create({
    data: { name, email, message, status: "NEW", userId },
    select: { id: true, createdAt: true },
  });

  void sendLeadNotificationEmail({ name, email, message });

  return NextResponse.json({ lead }, { status: 201 });
}
