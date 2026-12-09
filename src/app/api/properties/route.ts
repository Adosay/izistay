import { NextResponse } from "next/server";
import { getCurrentHost } from "@/lib/auth";
import { HOST_PLANS } from "@/lib/plans";
import { createProperty, listOrders, listProperties } from "@/lib/store";
import type { Property } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const [properties, orders] = await Promise.all([
    listProperties(host.id),
    listOrders(host.id),
  ]);
  return NextResponse.json({ host, properties, orders });
}

export async function POST(req: Request) {
  const host = await getCurrentHost();
  if (!host) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as Partial<Property>;
  if (!body.name || !body.name.trim()) {
    return NextResponse.json({ error: "Le nom du logement est requis." }, { status: 400 });
  }

  const existing = await listProperties(host.id);
  const planDef = HOST_PLANS[host.plan];
  if (existing.length >= planDef.maxProperties) {
    return NextResponse.json(
      {
        error: `Limite atteinte pour le plan ${planDef.name} (${planDef.maxProperties} logement${planDef.maxProperties > 1 ? "s" : ""}). Passe au plan supérieur pour ajouter plus de logements.`,
        code: "PLAN_LIMIT_REACHED",
      },
      { status: 403 }
    );
  }

  // Marque blanche uniquement sur Conciergerie / Agence
  const sanitized: Partial<Property> = {
    ...body,
    whiteLabel: planDef.whiteLabel ? Boolean(body.whiteLabel) : false,
  };

  const property = await createProperty(sanitized, host.id);
  return NextResponse.json({ property }, { status: 201 });
}
