import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { contactSchema } from "@/lib/validators";
import { sendLeadNotificationEmail, sendLeadConfirmationEmail } from "@/lib/email";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!checkRateLimit(`contact:${getIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests — please wait before submitting again." },
      { status: 429 },
    );
  }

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

  const [notifyResult, confirmResult] = await Promise.all([
    sendLeadNotificationEmail({ name, email, message }),
    sendLeadConfirmationEmail({ name, email }),
  ]);
  if (notifyResult && !notifyResult.ok) {
    console.error(`[contact] Lead ${lead.id} created but admin notification failed:`, notifyResult.error);
  }
  if (confirmResult && !confirmResult.ok) {
    console.error(`[contact] Lead ${lead.id} created but client confirmation failed:`, confirmResult.error);
  }

  return NextResponse.json({ lead }, { status: 201 });
}
