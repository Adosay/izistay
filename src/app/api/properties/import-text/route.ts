import { NextResponse } from "next/server";
import { parseAirbnbListingText } from "@/lib/concierge";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { text?: string };
  const raw = (body.text || "").trim();
  if (raw.length < 15) {
    return NextResponse.json(
      { error: "Colle au moins quelques lignes de l'annonce Airbnb." },
      { status: 400 }
    );
  }
  const parsed = parseAirbnbListingText(raw);
  return NextResponse.json({ parsed });
}
