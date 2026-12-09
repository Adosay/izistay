import { NextResponse } from "next/server";
import { generateConciergeReply } from "@/lib/concierge";
import { getPropertyBySlug, incrementPropertyChats } from "@/lib/store";
import type { GuestLang } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_LANGS = new Set<GuestLang>(["fr", "en", "es", "de", "it", "ar"]);

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    slug?: string;
    message?: string;
    lang?: GuestLang;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
  };

  const slug = (body.slug || "").trim();
  const message = (body.message || "").trim();
  const lang: GuestLang = body.lang && VALID_LANGS.has(body.lang) ? body.lang : "fr";

  if (!slug || !message) {
    return NextResponse.json({ error: "Paramètres manquants." }, { status: 400 });
  }

  const property = await getPropertyBySlug(slug);
  if (!property) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }

  const result = await generateConciergeReply({
    property,
    message,
    history: body.history,
    lang,
  });

  await incrementPropertyChats(property.slug);

  return NextResponse.json({
    reply: result.reply,
    mode: result.mode,
  });
}
