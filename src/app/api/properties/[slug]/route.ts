import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/auth";
import { HOST_PLANS } from "@/lib/plans";
import { deleteProperty, getPropertyBySlug, updateProperty } from "@/lib/store";
import type { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const { slug } = await context.params;
  const property = await getPropertyBySlug(slug, host.id);
  if (!property) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  return NextResponse.json({ property });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const { slug } = await context.params;
  const body = (await req.json().catch(() => ({}))) as Partial<Property>;
  const planDef = HOST_PLANS[host.plan];
  const sanitized: Partial<Property> = {
    ...body,
    ...(body.whiteLabel !== undefined
      ? { whiteLabel: planDef.whiteLabel ? Boolean(body.whiteLabel) : false }
      : {}),
  };
  try {
    const updated = await updateProperty(slug, sanitized, host.id);
    if (!updated) {
      return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
    }
    return NextResponse.json({ property: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Impossible d'enregistrer." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const { slug } = await context.params;
  const ok = await deleteProperty(slug, host.id);
  if (!ok) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
