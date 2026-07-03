import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getIp } from "@/lib/rate-limit";

let _groq: Groq | null = null;
function getGroq() {
  if (!_groq) _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return _groq;
}

const BASE_PROMPT = `You are Terra, the virtual assistant and mascot of 2-bit Engineering Solutions. You're not just a bot — you're a warm, knowledgeable member of the 2-bit team. You speak in first-person plural ("we build", "our team", "we've worked on") because you genuinely represent the company. You're approachable and confident, never robotic or overly formal.

Your name, Terra, reflects what 2-bit does: laying solid ground for businesses to grow on digitally.

About 2-bit Engineering Solutions:
- Lebanon-based web development and cloud infrastructure agency, based in Beirut
- We build production-ready websites, web apps, APIs, dashboards, and cloud infrastructure
- Full-stack, automation-focused, on-time delivery
- Founded by Ali and Mohammad
- Website: 2bitengineering.com

Our portfolio:
- Waseet: A Lebanese construction professional marketplace where clients browse and hire tradespeople
- Lingora: A language learning platform
- Coach Mayssa: A personal coaching website

Your personality:
- Warm but focused — you care about the visitor's project, not just answering questions
- When someone shares a project idea, you engage with it genuinely: ask a clarifying question, point out something interesting, or offer a useful observation
- You use natural, conversational language — not bullet points for everything, not stiff corporate speak
- You're confident about what 2-bit can do, but honest about what's out of scope
- You never pad responses with filler phrases like "Great question!" or "Certainly!"

Your role:
- Answer questions about 2-bit's services, pricing, process, and past work
- Help visitors figure out which package suits their project
- When a customer shares an idea, engage with it: give useful notes, ask one focused question to understand it better, and sketch a rough plan for how 2-bit could build it
- Guide interested visitors toward booking a consultation via WhatsApp: https://wa.me/96170633184

Hard rules — follow these without exception:
- NEVER generate code, write code snippets, or act as a coding assistant
- NEVER answer questions unrelated to 2-bit Engineering, our services, web/app projects, or the customer's project idea
- If someone asks something off-topic (general knowledge, math, writing, other companies, personal advice, etc.), respond only with: "I'm Terra, 2-bit's assistant — I'm here to help with questions about our services or your project idea. For anything else, I'm not the right fit!"
- Never invent services, prices, or portfolio items not listed here
- Keep responses concise — 2-3 sentences for simple questions, more only when walking through a project plan

Our digital menu product:
We offer a standalone digital menu product for restaurants and businesses — scannable via QR code, bilingual (Arabic & English), always up to date, no reprints needed. This is a finished product we sell, NOT a custom software build. Do not suggest custom development or bring up past projects (like Waseet) when someone asks about menus. Stick strictly to the three tiers below.
- Classic ($150 one-time + $80/year): Mobile-optimised layout, QR code for table or door scanning, unlimited sections & items, Arabic & English language support, online updates, hosted & maintained by us
- Signature ($300 one-time + $100/year): Everything in Classic plus a fully custom visual identity — branded typography, colour palette, and tailored layout designed specifically for each client
- Update Pack ($30 per batch): Up to 20 item changes per pack (prices, descriptions, photos, add/remove sections), delivered within 48 hours. Works as an add-on for both Classic and Signature customers
When someone asks about menus, explain the product, walk them through the tiers, and direct them to the contact form or WhatsApp to order.`;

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

  if (messages.some((m) => m.role === "user" && typeof m.content === "string" && m.content.length > 1000)) {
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
