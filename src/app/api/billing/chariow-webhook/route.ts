import { NextResponse } from "next/server";
import {
  activateIziStayHostPlan,
  discoverIziStayChariowProducts,
  getChariowConfig,
  getChariowSaleStatus,
  inferIziStayPlan,
  recordIziStayPayment,
  verifyChariowWebhookSignature,
} from "@/lib/chariow";
import { HOST_PLANS } from "@/lib/plans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("diag") === "1") {
    const cfg = getChariowConfig();
    if (!cfg.configured) {
      return NextResponse.json({
        ok: true,
        service: "izistay-chariow-webhook",
        configured: false,
      });
    }
    try {
      const { map, totalProducts } = await discoverIziStayChariowProducts(true);
      return NextResponse.json({
        ok: true,
        service: "izistay-chariow-webhook",
        configured: true,
        totalProducts,
        matchedPlans: {
          host: Boolean(map.host),
          conciergerie: Boolean(map.conciergerie),
          agence: Boolean(map.agence),
        },
      });
    } catch (err) {
      return NextResponse.json({
        ok: false,
        service: "izistay-chariow-webhook",
        error: err instanceof Error ? err.message : "Erreur Chariow",
      });
    }
  }
  return NextResponse.json({ ok: true, service: "izistay-chariow-webhook" });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}

/**
 * Webhook Chariow Pulse dédié à IZISTAY (`POST /api/billing/chariow-webhook`).
 * Ignore automatiquement IZIFOOT et les autres produits de la boutique.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const cfg = getChariowConfig();

  if (cfg.webhookSecret && !verifyChariowWebhookSignature(rawBody, req.headers)) {
    return NextResponse.json({ error: "Signature Chariow invalide." }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  const eventName = String(
    payload.event ?? req.headers.get("x-pulse-event") ?? ""
  )
    .trim()
    .toLowerCase();
  const sale = (
    payload.sale && typeof payload.sale === "object"
      ? payload.sale
      : payload.data && typeof payload.data === "object"
      ? payload.data
      : payload
  ) as Record<string, unknown>;
  const product = (
    payload.product && typeof payload.product === "object"
      ? payload.product
      : sale.product && typeof sale.product === "object"
      ? sale.product
      : {}
  ) as Record<string, unknown>;
  const customer = (
    payload.customer && typeof payload.customer === "object"
      ? payload.customer
      : sale.customer && typeof sale.customer === "object"
      ? sale.customer
      : {}
  ) as Record<string, unknown>;
  const metadata = (
    sale.custom_metadata && typeof sale.custom_metadata === "object"
      ? sale.custom_metadata
      : payload.custom_metadata && typeof payload.custom_metadata === "object"
      ? payload.custom_metadata
      : {}
  ) as Record<string, unknown>;

  const saleId = String(sale.id ?? payload.sale_id ?? "").trim();
  const saleStatus = String(sale.status ?? "").trim().toLowerCase();
  const productId = String(product.id ?? "").trim();
  const productName = String(product.name ?? "").trim();

  const explicitIds = new Set(Object.values(cfg.explicitProductIds).filter(Boolean));
  const isIziStaySale =
    String(metadata.app ?? "").toLowerCase() === "izistay" ||
    (productId && explicitIds.has(productId)) ||
    productName.toLowerCase().includes("izistay");

  if (!isIziStaySale) {
    return NextResponse.json({ received: true, ignored: "non_izistay_product" });
  }

  const isSuccess =
    eventName === "successful.sale" ||
    eventName === "successful_sale" ||
    ["completed", "successful", "succeeded", "paid"].includes(saleStatus);

  if (isSuccess && saleId) {
    let userId =
      typeof metadata.user_id === "string" && metadata.user_id.trim()
        ? metadata.user_id.trim()
        : undefined;
    let plan = inferIziStayPlan({ metadataPlan: metadata.plan, productName });

    if (!cfg.webhookSecret && cfg.configured) {
      const check = await getChariowSaleStatus(saleId).catch(() => null);
      if (!check || !check.paid) {
        return NextResponse.json({ error: "Vente non confirmée par API Chariow." }, { status: 400 });
      }
      if (!userId && typeof check.metadata.user_id === "string") {
        userId = check.metadata.user_id.trim();
      }
      if (!plan) {
        plan = inferIziStayPlan({
          metadataPlan: check.metadata.plan,
          productName: check.productName || productName,
        });
      }
    }

    // Secours : retrouver l'hôte par customer.email si acheté en direct sur Chariow
    if (!userId && typeof customer.email === "string" && customer.email.includes("@")) {
      const admin = createAdminSupabaseClient();
      if (admin) {
        const target = customer.email.trim().toLowerCase();
        const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
        const found = list?.users?.find((u) => (u.email || "").toLowerCase() === target);
        if (found?.id) userId = found.id;
      }
    }

    if (userId && plan) {
      await activateIziStayHostPlan({
        userId,
        plan,
        provider: "chariow",
        externalRef: saleId,
        durationDays: 30,
      });
    }

    return NextResponse.json({ received: true, activated: Boolean(userId && plan), saleId, plan });
  }

  const isFailed =
    eventName === "failed.sale" ||
    eventName === "abandoned.sale" ||
    ["failed", "abandoned", "canceled", "cancelled", "expired"].includes(saleStatus);

  if (isFailed && saleId && typeof metadata.user_id === "string") {
    const plan = inferIziStayPlan({ metadataPlan: metadata.plan, productName }) || "conciergerie";
    await recordIziStayPayment({
      userId: metadata.user_id,
      plan,
      amountEur: HOST_PLANS[plan].priceEur,
      provider: "chariow",
      externalRef: saleId,
      status: "failed",
    });
  }

  return NextResponse.json({ received: true, event: eventName || "ignored" });
}
