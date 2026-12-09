import { NextResponse } from "next/server";
import { deleteProperty, getPropertyBySlug, updateProperty } from "@/lib/store";
import type { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const property = getPropertyBySlug(slug);
  if (!property) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  return NextResponse.json({ property });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const body = (await req.json().catch(() => ({}))) as Partial<Property>;
  const updated = updateProperty(slug, body);
  if (!updated) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  return NextResponse.json({ property: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const ok = deleteProperty(slug);
  if (!ok) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
