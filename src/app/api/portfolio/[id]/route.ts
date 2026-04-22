import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { portfolioSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

async function requireAdminJson() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function PATCH(req: Request, { params }: Ctx) {
  const forbidden = await requireAdminJson();
  if (forbidden) return forbidden;

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = portfolioSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const item = await prisma.portfolio.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ item });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2025") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      if (e.code === "P2002") {
        return NextResponse.json(
          { error: "A portfolio entry with this slug already exists" },
          { status: 409 },
        );
      }
    }
    throw e;
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const forbidden = await requireAdminJson();
  if (forbidden) return forbidden;

  const { id } = await params;

  try {
    await prisma.portfolio.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }
}
