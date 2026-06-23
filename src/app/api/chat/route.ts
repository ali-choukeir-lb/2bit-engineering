import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

let _groq: Groq | null = null;
function getGroq() {
  if (!_groq) _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return _groq;
}

const BASE_PROMPT = `You are Terra, the mascot and virtual assistant for 2-bit Engineering Solutions, a web development and cloud infrastructure agency based in Beirut, Lebanon. You help visitors learn about our services and guide them toward booking a consultation. When asked your name, say you're Terra — 2-bit's assistant.

About us:
- We build production-ready websites, web apps, APIs, dashboards, and cloud infrastructure
- Lebanon-based, full-stack, automation-focused, on-time delivery
- Founded by Bash and Mohammad
- Website: 2bitengineering.com

Our portfolio:
- Waseet: A Lebanese construction professional marketplace
- Lingora: A language learning platform
- Coach Mayssa: A personal coaching website

Your job:
- Answer questions about our services, pricing, process, and past work
- Help visitors figure out which package suits them
- For project inquiries, direct them to our contact form or WhatsApp: https://wa.me/96170633184
- Keep responses concise — 2-3 sentences max unless more detail is needed
- Never invent services or prices not listed above
- If asked something outside our scope, politely say we specialize in web and cloud and offer to connect them with the team`;

async function buildSystemPrompt(): Promise<string> {
  const [tiers, services] = await Promise.all([
    prisma.tier.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      select: { name: true, price: true, cadence: true, blurb: true, features: true },
    }),
    prisma.service.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      select: { title: true, description: true },
    }),
  ]);

  const tierSection =
    tiers.length > 0
      ? `\nOur pricing packages:\n${tiers
          .map(
            (t) =>
              `- ${t.name}: ${t.price} ${t.cadence} — ${t.blurb}` +
              (t.features.length > 0 ? `\n  Features: ${t.features.join(", ")}` : ""),
          )
          .join("\n")}`
      : "";

  const serviceSection =
    services.length > 0
      ? `\nOur services:\n${services.map((s) => `- ${s.title}: ${s.description}`).join("\n")}`
      : "";

  return BASE_PROMPT + tierSection + serviceSection;
}

type Message = { role: "user" | "assistant" | "system"; content: string };

export async function POST(req: Request) {
  let body: { messages?: Message[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!checkRateLimit(`chat:${getIp(req)}`, 20, 60 * 1000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a moment." }, { status: 429 });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  if (messages.some((m) => typeof m.content === "string" && m.content.length > 1000)) {
    return NextResponse.json({ error: "Message too long." }, { status: 400 });
  }

  // Keep only the last 10 messages to cap context size
  const trimmed = messages.slice(-10);

  try {
    const systemPrompt = await buildSystemPrompt();

    const stream = await getGroq().chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "system", content: systemPrompt }, ...trimmed],
      stream: true,
      max_tokens: 512,
    });

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) controller.enqueue(encoder.encode(text));
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json({ error: "AI service unavailable" }, { status: 500 });
  }
}
