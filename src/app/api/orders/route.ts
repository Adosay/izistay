import { NextResponse } from "next/server";
import { createOrder, getPropertyBySlug, listOrders, updateOrderStatus } from "@/lib/store";
import type { ExtraOrder } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ orders: listOrders() });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    slug?: string;
    extraId?: string;
    guestName?: string;
    guestContact?: string;
    preferredTime?: string;
    note?: string;
  };

  const property = body.slug ? getPropertyBySlug(body.slug) : null;
  if (!property) {
    return NextResponse.json({ error: "Logement introuvable." }, { status: 404 });
  }
  const extra = property.extras.find((e) => e.id === body.extraId && e.enabled);
  if (!extra) {
    return NextResponse.json({ error: "Option indisponible." }, { status: 404 });
  }
  const guestName = (body.guestName || "").trim();
  const guestContact = (body.guestContact || "").trim();
  if (!guestName || !guestContact) {
    return NextResponse.json(
      { error: "Nom et WhatsApp/email requis." },
      { status: 400 }
    );
  }

  const order = createOrder({
    propertyId: property.id,
    propertySlug: property.slug,
    propertyName: property.name,
    extraId: extra.id,
    extraTitle: extra.title,
    price: extra.price,
    currency: extra.currency,
    guestName,
    guestContact,
    preferredTime: (body.preferredTime || "").trim(),
    note: (body.note || "").trim(),
  });

  return NextResponse.json({ order }, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    orderId?: string;
    status?: ExtraOrder["status"];
  };
  if (!body.orderId || !body.status) {
    return NextResponse.json({ error: "Paramètres invalides." }, { status: 400 });
  }
  const updated = updateOrderStatus(body.orderId, body.status);
  if (!updated) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }
  return NextResponse.json({ order: updated });
}
