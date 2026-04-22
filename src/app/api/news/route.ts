import { NextResponse } from "next/server";
import { fetchTechNews } from "@/lib/news";

export async function GET() {
  try {
    const articles = await fetchTechNews();
    return NextResponse.json({ articles });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to fetch news";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
