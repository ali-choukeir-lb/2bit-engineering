import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/authz";
import { siteSettingsSchema } from "@/lib/validators";

const SETTING_KEYS = [
  "contact.email",
  "contact.phone",
  "contact.location",
  "social.linkedin",
  "social.instagram",
] as const;

export async function GET() {
  const forbidden = await requireAdminApi();
  if (forbidden) return forbidden;
  const rows = await prisma.siteSetting.findMany({ where: { id: { in: [...SETTING_KEYS] } } });
  const data = Object.fromEntries(rows.map((r) => [r.id, r.value]));
  return NextResponse.json(data);
}

export async function PATCH(req: Request) {
  const forbidden = await requireAdminApi();
  if (forbidden) return forbidden;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  await Promise.all(
    SETTING_KEYS.map((key) =>
      prisma.siteSetting.upsert({
        where: { id: key },
        update: { value: parsed.data[key] ?? "" },
        create: { id: key, value: parsed.data[key] ?? "" },
      }),
    ),
  );

  return NextResponse.json({ ok: true });
}
