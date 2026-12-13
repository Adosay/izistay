export type HostPlan = "free" | "host" | "conciergerie" | "agence";

export interface HostPlanDefinition {
  id: HostPlan;
  name: string;
  priceEur: number;
  priceUsd: number;
  priceXof: number;
  maxProperties: number;
  maxChatsPerMonth: number | null; // null = illimité
  whiteLabel: boolean;
  paidExtras: boolean;
  checkoutEnvKey?: string;
}

export const HOST_PLANS: Record<HostPlan, HostPlanDefinition> = {
  free: {
    id: "free",
    name: "Découverte",
    priceEur: 0,
    priceUsd: 0,
    priceXof: 0,
    maxProperties: 1,
    maxChatsPerMonth: 20,
    whiteLabel: false,
    paidExtras: true,
  },
  host: {
    id: "host",
    name: "Host",
    priceEur: 19,
    priceUsd: 19,
    priceXof: 12500,
    maxProperties: 3,
    maxChatsPerMonth: null,
    whiteLabel: false,
    paidExtras: true,
    checkoutEnvKey: "NEXT_PUBLIC_CHECKOUT_URL_HOST",
  },
  conciergerie: {
    id: "conciergerie",
    name: "Conciergerie",
    priceEur: 49,
    priceUsd: 49,
    priceXof: 32000,
    maxProperties: 15,
    maxChatsPerMonth: null,
    whiteLabel: true,
    paidExtras: true,
    checkoutEnvKey: "NEXT_PUBLIC_CHECKOUT_URL_CONCIERGERIE",
  },
  agence: {
    id: "agence",
    name: "Agence",
    priceEur: 99,
    priceUsd: 99,
    priceXof: 65000,
    maxProperties: 50,
    maxChatsPerMonth: null,
    whiteLabel: true,
    paidExtras: true,
    checkoutEnvKey: "NEXT_PUBLIC_CHECKOUT_URL_AGENCE",
  },
};

export function normalizeHostPlan(raw?: string | null): HostPlan {
  const v = (raw || "").trim().toLowerCase();
  if (v === "host" || v === "conciergerie" || v === "agence") return v;
  return "free";
}

export function getCheckoutUrlForPlan(plan: Exclude<HostPlan, "free">): string | null {
  if (plan === "host") return (process.env.NEXT_PUBLIC_CHECKOUT_URL_HOST || "").trim() || null;
  if (plan === "conciergerie") {
    return (process.env.NEXT_PUBLIC_CHECKOUT_URL_CONCIERGERIE || "").trim() || null;
  }
  if (plan === "agence") return (process.env.NEXT_PUBLIC_CHECKOUT_URL_AGENCE || "").trim() || null;
  return null;
}
