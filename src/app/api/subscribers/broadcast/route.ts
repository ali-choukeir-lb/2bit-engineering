import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { broadcastSchema } from "@/lib/validators";
import { sendBroadcastEmail } from "@/lib/email";

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = broadcastSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const subscribers = await prisma.subscriber.findMany({ select: { email: true } });
  if (subscribers.length === 0) {
    return NextResponse.json({ ok: true, sent: 0 });
  }

  const emails = subscribers.map((s) => s.email);
  const result = await sendBroadcastEmail(emails, parsed.data.subject, parsed.data.body);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ ok: true, sent: emails.length });
}
