import { NextResponse } from "next/server";
import { createProperty, listOrders, listProperties } from "@/lib/store";
import type { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    properties: listProperties(),
    orders: listOrders(),
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Partial<Property>;
  if (!body.name || !body.name.trim()) {
    return NextResponse.json({ error: "Le nom du logement est requis." }, { status: 400 });
  }
  const property = createProperty(body);
  return NextResponse.json({ property }, { status: 201 });
}
