import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { CustomSection, ExtraItem, ExtraOrder, LocalTip, Property, StoreData } from "@/lib/types";

const STORE_PATH = path.resolve(process.cwd(), "data", "izistay_store.json");

const DEFAULT_PROPERTIES: Property[] = [
  {
    id: "prop-loft-marais",
    slug: "loft-marais-paris",
    name: "Loft Lumière — Le Marais",
    city: "Paris 3ᵉ",
    country: "France",
    addressHint: "Rue de Bretagne, 75003 Paris (Code immeuble envoyé le matin)",
    hostName: "Camille · Atelier Marais Conciergerie",
    hostPhone: "+33612345678",
    brandName: "Atelier Marais",
    whiteLabel: false,
    currency: "EUR",
    welcomeMessage:
      "Bienvenue au Loft Lumière ! Tout est prêt pour votre séjour au cœur du Marais. Scannez, copiez le Wi-Fi en 1 clic ou posez n'importe quelle question à votre concierge IA 24h/24.",
    wifiName: "LoftMarais_Fibre5G",
    wifiPassword: "Marais2026!",
    checkInTime: "15h00 – 22h00 (arrivée autonome 24h/24)",
    checkOutTime: "11h00",
    accessInstructions:
      "Porte rue : code 4829A. Cour intérieure, bâtiment B au fond à gauche, 2ᵉ étage porte droite. Boîte à clés noire à droite de la porte : code 7391 puis poussez le loquet vers le bas.",
    checkOutInstructions:
      "Merci d'éteindre la climatisation et les lumières, de déposer les serviettes utilisées dans la douche, de jeter les poubelles dans le local cour (porte grise) et de remettre les clés dans la boîte à clés (code 7391).",
    appliancesGuide:
      "• Climatisation / Chauffage : télécommande blanche murale à côté du canapé, mode Soleil (chauffage) ou Flocon (froid), 21°C recommandé.\n• Machine Nespresso : capsules offertes dans le tiroir gauche, bouton gauche = expresso, bouton droit = lungo.\n• Lave-linge séchant : programme 30 min Express sur la position 4, dosettes sous l'évier.\n• Smart TV : Netflix et YouTube déjà connectés sur la télécommande Samsung.",
    parkingInfo:
      "Parking Indigo Temple (132 rue du Temple, à 4 min à pied, ~32 €/24h). Métro Filles du Calvaire (Ligne 8) à 3 min et Arts et Métiers (Lignes 3 & 11) à 5 min.",
    houseRules: [
      "Logement strictement non-fumeur (détecteur sensible).",
      "Merci de respecter le calme de l'immeuble après 22h00.",
      "Pas de fêtes ni d'invités supplémentaires non déclarés.",
      "Animaux non admis sans accord préalable.",
    ],
    localTips: [
      {
        id: "tip-1",
        category: "restaurant",
        name: "Marché des Enfants Rouges",
        distance: "2 min à pied",
        note: "Le plus vieux marché couvert de Paris — stands libanais, japonais et marocain excellents.",
      },
      {
        id: "tip-2",
        category: "restaurant",
        name: "Boulangerie Poilâne / Du Pain et des Idées",
        distance: "4 min à pied",
        note: "Croissants chauds dès 7h00, idéal pour le petit-déjeuner.",
      },
      {
        id: "tip-3",
        category: "supermarket",
        name: "Monoprix & Franprix Rue de Bretagne",
        distance: "3 min à pied",
        note: "Ouvert tous les jours jusqu'à 22h00 (dimanche 20h00).",
      },
      {
        id: "tip-4",
        category: "transport",
        name: "RER B Châtelet-Les Halles (Direct CDG / Orly)",
        distance: "12 min à pied",
        note: "Trajet direct vers l'aéroport Paris-CDG en 35 min.",
      },
    ],
    customSections: [
      {
        id: "sec-demo-trash",
        icon: "🗑️",
        title: "Poubelles & Tri sélectif",
        content:
          "Local poubelles dans la cour intérieure (porte grise à gauche). Bac jaune = recyclage (cartons, plastiques), bac vert = ordures ménagères.",
      },
    ],
    extras: [
      {
        id: "ext-late-checkout",
        title: "Départ tardif (+2h jusqu'à 13h00)",
        description: "Profitez de votre matinée sans stress et gardez l'appartement jusqu'à 13h.",
        price: 25,
        currency: "EUR",
        icon: "clock",
        enabled: true,
      },
      {
        id: "ext-airport",
        title: "Chauffeur privé Aéroport CDG / Orly",
        description: "Berline confortable avec pancarte nominative, suivi de vol inclus.",
        price: 65,
        currency: "EUR",
        icon: "car",
        enabled: true,
      },
      {
        id: "ext-early-checkin",
        title: "Arrivée anticipée (dès 12h00)",
        description: "Déposez vos valises et installez-vous plus tôt selon disponibilité.",
        price: 25,
        currency: "EUR",
        icon: "key",
        enabled: true,
      },
      {
        id: "ext-cleaning",
        title: "Ménage intermédiaire & draps frais",
        description: "Passage complet de notre équipe ménage + changement linge de lit & serviettes.",
        price: 45,
        currency: "EUR",
        icon: "sparkles",
        enabled: true,
      },
    ],
    viewsCount: 142,
    chatsCount: 68,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-09T07:00:00.000Z",
  },
  {
    id: "prop-villa-teranga",
    slug: "villa-teranga-dakar",
    name: "Villa Teranga — Almadies",
    city: "Dakar",
    country: "Sénégal",
    addressHint: "Zone 12 Almadies, à 3 min de la Pointe des Almadies",
    hostName: "Sadikh · Teranga Stay",
    hostPhone: "+221778771818",
    brandName: "Teranga Stay",
    whiteLabel: false,
    currency: "EUR",
    welcomeMessage:
      "Dalal ak diam ! Bienvenue à la Villa Teranga aux Almadies. Retrouvez votre Wi-Fi Fibre, le guide piscine & clim, et votre concierge IA disponible 24h/24.",
    wifiName: "Teranga_Fibre_Orange",
    wifiPassword: "Teranga221!",
    checkInTime: "14h00 – 23h00 (gardien 24h/24)",
    checkOutTime: "12h00",
    accessInstructions:
      "À votre arrivée devant le portail gris, sonnez chez le gardien Moussa (présent 24h/24) en indiquant votre nom de réservation. Il vous remettra le badge et le trousseau.",
    checkOutInstructions:
      "Éteignez les climatiseurs des chambres, fermez les baies vitrées côté piscine et remettez les clés directement au gardien avant 12h00.",
    appliancesGuide:
      "• Climatisation : interrupteur mural général à côté de la porte de chaque chambre + télécommande réglée sur 23°C.\n• Groupe électrogène : bascule automatique en 15 secondes en cas de coupure Senelec.\n• Piscine privée : éclairage nocturne via le bouton à droite de la baie vitrée du salon.",
    parkingInfo: "Place de parking privée et sécurisée à l'intérieur de la cour (2 véhicules).",
    houseRules: [
      "Respect du voisinage calme après 23h00 autour de la piscine.",
      "Interdiction de fumer à l'intérieur des chambres (terrasse autorisée).",
      "Signalez immédiatement tout souci technique sur WhatsApp.",
    ],
    localTips: [
      {
        id: "tip-dkr-1",
        category: "restaurant",
        name: "Chez Fatou / La Pointe des Almadies",
        distance: "4 min en voiture",
        note: "Poissons grillés face à l'océan, coucher de soleil magnifique.",
      },
      {
        id: "tip-dkr-2",
        category: "supermarket",
        name: "Auchan Almadies & Brioche Dorée",
        distance: "3 min en voiture",
        note: "Courses, boulangerie, distributeur GAB sur place.",
      },
      {
        id: "tip-dkr-3",
        category: "transport",
        name: "Aéroport AIBD (Blaise Diagne)",
        distance: "55 min via autoroute à péage",
        note: "Nous pouvons réserver un chauffeur fiable climatisé depuis l'onglet Extras.",
      },
    ],
    customSections: [
      {
        id: "sec-demo-pool",
        icon: "🏊",
        title: "Piscine & Sécurité",
        content:
          "Piscine privée accessible de 7h à 23h. Serviettes de plage bleues disponibles dans le placard du salon. Merci de rincer le sable avant d'entrer dans l'eau.",
      },
    ],
    extras: [
      {
        id: "ext-dkr-aibd",
        title: "Transfert Aéroport AIBD (Berline climatisée)",
        description: "Chauffeur ponctuel avec péage autoroute inclus.",
        price: 45,
        currency: "EUR",
        icon: "car",
        enabled: true,
      },
      {
        id: "ext-dkr-late",
        title: "Départ tardif jusqu'à 16h00",
        description: "Idéal pour les vols du soir vers l'Europe.",
        price: 30,
        currency: "EUR",
        icon: "clock",
        enabled: true,
      },
      {
        id: "ext-dkr-chef",
        title: "Cuisinière privée (Thiéboudienne / Yassa)",
        description: "Repas sénégalais maison préparé sur place pour jusqu'à 4 personnes.",
        price: 35,
        currency: "EUR",
        icon: "utensils",
        enabled: true,
      },
    ],
    viewsCount: 94,
    chatsCount: 41,
    createdAt: "2026-12-03T12:00:00.000Z",
    updatedAt: "2026-12-09T07:00:00.000Z",
  },
];

const DEFAULT_ORDERS: ExtraOrder[] = [
  {
    id: "ord-demo-1",
    propertyId: "prop-loft-marais",
    propertySlug: "loft-marais-paris",
    propertyName: "Loft Lumière — Le Marais",
    extraId: "ext-late-checkout",
    extraTitle: "Départ tardif (+2h jusqu'à 13h00)",
    price: 25,
    currency: "EUR",
    guestName: "Sarah Mitchell",
    guestContact: "+44 7700 900123",
    preferredTime: "Dimanche 13h00",
    note: "Our Eurostar is at 15:13, thank you!",
    status: "confirmed",
    createdAt: "2026-12-08T18:30:00.000Z",
  },
];

let memoryStore: StoreData | null = null;

function ensureLocalStore(): StoreData {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as StoreData;
      if (Array.isArray(parsed.properties) && Array.isArray(parsed.orders)) {
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // fallback
  }
  memoryStore = {
    properties: structuredClone(DEFAULT_PROPERTIES),
    orders: structuredClone(DEFAULT_ORDERS),
  };
  saveLocalStore(memoryStore);
  return memoryStore;
}

function saveLocalStore(data: StoreData): void {
  memoryStore = data;
  try {
    const dir = path.dirname(STORE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // read-only fs fallback
  }
}

function mapDbProperty(row: Record<string, unknown>): Property {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name || ""),
    city: String(row.city || ""),
    country: String(row.country || "France"),
    addressHint: String(row.address_hint || ""),
    hostName: String(row.host_name || ""),
    hostPhone: String(row.host_phone || ""),
    brandName: typeof row.brand_name === "string" && row.brand_name ? row.brand_name : undefined,
    whiteLabel: Boolean(row.white_label),
    currency: (row.currency === "USD" || row.currency === "XOF" ? row.currency : "EUR") as Property["currency"],
    welcomeMessage: String(row.welcome_message || ""),
    wifiName: String(row.wifi_name || ""),
    wifiPassword: String(row.wifi_password || ""),
    checkInTime: String(row.check_in_time || "15h00"),
    checkOutTime: String(row.check_out_time || "11h00"),
    accessInstructions: String(row.access_instructions || ""),
    checkOutInstructions: String(row.check_out_instructions || ""),
    appliancesGuide: String(row.appliances_guide || ""),
    parkingInfo: String(row.parking_info || ""),
    houseRules: Array.isArray(row.house_rules) ? (row.house_rules as string[]) : [],
    localTips: Array.isArray(row.local_tips) ? (row.local_tips as LocalTip[]) : [],
    customSections: Array.isArray(row.custom_sections)
      ? (row.custom_sections as CustomSection[])
      : [],
    extras: Array.isArray(row.extras) ? (row.extras as ExtraItem[]) : [],
    viewsCount: Number(row.views_count || 0),
    chatsCount: Number(row.chats_count || 0),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function mapDbOrder(row: Record<string, unknown>): ExtraOrder {
  return {
    id: String(row.id),
    propertyId: String(row.property_id),
    propertySlug: String(row.property_slug || ""),
    propertyName: String(row.property_name || ""),
    extraId: String(row.extra_id || ""),
    extraTitle: String(row.extra_title || ""),
    price: Number(row.price || 0),
    currency: (row.currency === "USD" || row.currency === "XOF" ? row.currency : "EUR") as ExtraOrder["currency"],
    guestName: String(row.guest_name || ""),
    guestContact: String(row.guest_contact || ""),
    preferredTime: String(row.preferred_time || ""),
    note: String(row.note || ""),
    status: (row.status === "confirmed" || row.status === "declined" ? row.status : "pending") as ExtraOrder["status"],
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export function slugifyPropertyName(name: string, city?: string): string {
  const base = `${name} ${city || ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `logement-${crypto.randomBytes(3).toString("hex")}`;
}

export async function listProperties(ownerId?: string): Promise<Property[]> {
  const admin = createAdminSupabaseClient();
  if (admin) {
    let q = admin
      .from("izistay_properties")
      .select("*")
      .order("created_at", { ascending: false });
    if (ownerId && ownerId !== "local-demo-host") {
      q = q.eq("owner_id", ownerId);
    }
    const { data, error } = await q;
    if (!error && data) {
      return data.map((r) => mapDbProperty(r as Record<string, unknown>));
    }
  }
  return ensureLocalStore().properties;
}

export async function getPropertyBySlug(
  slug: string,
  ownerId?: string
): Promise<Property | null> {
  const clean = slug.trim().toLowerCase();
  const admin = createAdminSupabaseClient();
  if (admin) {
    let q = admin.from("izistay_properties").select("*").eq("slug", clean);
    if (ownerId && ownerId !== "local-demo-host") {
      q = q.eq("owner_id", ownerId);
    }
    const { data, error } = await q.maybeSingle();
    if (!error && data) {
      return mapDbProperty(data as Record<string, unknown>);
    }
    // Toujours permettre d'afficher les 2 logements démo publics sur /stay/... si non trouvés en base
    if (!ownerId) {
      const demo = DEFAULT_PROPERTIES.find((p) => p.slug.toLowerCase() === clean);
      if (demo) return demo;
    }
    return null;
  }

  return (
    ensureLocalStore().properties.find((p) => p.slug.toLowerCase() === clean) ?? null
  );
}

export async function incrementPropertyViews(slug: string): Promise<void> {
  const admin = createAdminSupabaseClient();
  if (admin) {
    const { data } = await admin
      .from("izistay_properties")
      .select("id, views_count")
      .eq("slug", slug)
      .maybeSingle();
    if (data?.id) {
      await admin
        .from("izistay_properties")
        .update({ views_count: Number(data.views_count || 0) + 1 })
        .eq("id", data.id);
    }
    return;
  }
  const store = ensureLocalStore();
  const prop = store.properties.find((p) => p.slug === slug);
  if (!prop) return;
  prop.viewsCount += 1;
  saveLocalStore(store);
}

export async function incrementPropertyChats(slug: string): Promise<void> {
  const admin = createAdminSupabaseClient();
  if (admin) {
    const { data } = await admin
      .from("izistay_properties")
      .select("id, chats_count")
      .eq("slug", slug)
      .maybeSingle();
    if (data?.id) {
      await admin
        .from("izistay_properties")
        .update({ chats_count: Number(data.chats_count || 0) + 1 })
        .eq("id", data.id);
    }
    return;
  }
  const store = ensureLocalStore();
  const prop = store.properties.find((p) => p.slug === slug);
  if (!prop) return;
  prop.chatsCount += 1;
  saveLocalStore(store);
}

export async function createProperty(
  input: Partial<Property>,
  ownerId?: string
): Promise<Property> {
  const name = (input.name || "Nouveau logement").trim();
  const city = (input.city || "Paris").trim();
  const currency = input.currency || "EUR";
  const defaultExtras: ExtraItem[] =
    Array.isArray(input.extras) && input.extras.length > 0
      ? input.extras
      : [
          {
            id: `ext-${crypto.randomUUID().slice(0, 6)}`,
            title: "Départ tardif (+2h)",
            description: "Gardez le logement 2 heures de plus le jour du départ.",
            price: currency === "XOF" ? 15000 : 25,
            currency,
            icon: "clock",
            enabled: true,
          },
          {
            id: `ext-${crypto.randomUUID().slice(0, 6)}`,
            title: "Transfert Aéroport privé",
            description: "Chauffeur ponctuel devant la porte à l'heure de votre choix.",
            price: currency === "XOF" ? 30000 : 55,
            currency,
            icon: "car",
            enabled: true,
          },
        ];

  const baseSlug = input.slug
    ? slugifyPropertyName(input.slug)
    : slugifyPropertyName(name, city);

  const admin = createAdminSupabaseClient();
  if (admin && ownerId && ownerId !== "local-demo-host") {
    let slug = baseSlug;
    const { data: existing } = await admin
      .from("izistay_properties")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (existing) {
      slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const row = {
      owner_id: ownerId,
      slug,
      name,
      city,
      country: (input.country || "France").trim(),
      address_hint: (input.addressHint || "").trim(),
      host_name: (input.hostName || "Votre Hôte").trim(),
      host_phone: (input.hostPhone || "").trim(),
      brand_name: (input.brandName || "").trim() || null,
      white_label: Boolean(input.whiteLabel),
      currency,
      welcome_message:
        (input.welcomeMessage || "").trim() ||
        `Bienvenue à ${name} ! Retrouvez votre Wi-Fi, le guide du logement et votre concierge IA disponible 24h/24.`,
      wifi_name: (input.wifiName || "WiFi_Appartement").trim(),
      wifi_password: (input.wifiPassword || "A_Renseigner").trim(),
      check_in_time: (input.checkInTime || "15h00").trim(),
      check_out_time: (input.checkOutTime || "11h00").trim(),
      access_instructions:
        (input.accessInstructions || "").trim() ||
        "Les codes d'accès et instructions d'arrivée sont envoyés le matin de votre arrivée.",
      check_out_instructions:
        (input.checkOutInstructions || "").trim() ||
        "Merci d'éteindre lumières et clim, de fermer les fenêtres et de laisser les clés à l'endroit prévu.",
      appliances_guide:
        (input.appliancesGuide || "").trim() ||
        "• Wi-Fi haut débit inclus\n• Cuisine équipée et machine à café à disposition",
      parking_info: (input.parkingInfo || "").trim() || "Stationnement public à proximité.",
      house_rules:
        Array.isArray(input.houseRules) && input.houseRules.length > 0
          ? input.houseRules.filter(Boolean)
          : ["Logement non-fumeur.", "Calme souhaité après 22h00.", "Pas de fêtes."],
      local_tips: Array.isArray(input.localTips) ? input.localTips : [],
      custom_sections: Array.isArray(input.customSections) ? input.customSections : [],
      extras: defaultExtras,
    };

    let { data, error } = await admin
      .from("izistay_properties")
      .insert(row)
      .select("*")
      .single();
    if (error && /custom_sections/i.test(error.message)) {
      const { custom_sections: _ignored, ...rowWithoutCustom } = row;
      void _ignored;
      const retry = await admin
        .from("izistay_properties")
        .insert(rowWithoutCustom)
        .select("*")
        .single();
      data = retry.data;
      error = retry.error;
    }
    if (error || !data) {
      throw new Error(error?.message || "Impossible de créer le logement sur Supabase.");
    }
    return mapDbProperty(data as Record<string, unknown>);
  }

  // Local mode
  const store = ensureLocalStore();
  let slug = baseSlug;
  if (store.properties.some((p) => p.slug === slug)) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
  }
  const now = new Date().toISOString();
  const created: Property = {
    id: `prop-${crypto.randomUUID().slice(0, 8)}`,
    slug,
    name,
    city,
    country: (input.country || "France").trim(),
    addressHint: (input.addressHint || "").trim(),
    hostName: (input.hostName || "Votre Hôte").trim(),
    hostPhone: (input.hostPhone || "").trim(),
    brandName: (input.brandName || "").trim() || undefined,
    whiteLabel: Boolean(input.whiteLabel),
    currency,
    welcomeMessage:
      (input.welcomeMessage || "").trim() ||
      `Bienvenue à ${name} ! Retrouvez votre Wi-Fi, le guide du logement et votre concierge IA disponible 24h/24.`,
    wifiName: (input.wifiName || "WiFi_Appartement").trim(),
    wifiPassword: (input.wifiPassword || "A_Renseigner").trim(),
    checkInTime: (input.checkInTime || "15h00").trim(),
    checkOutTime: (input.checkOutTime || "11h00").trim(),
    accessInstructions:
      (input.accessInstructions || "").trim() ||
      "Les codes d'accès et instructions d'arrivée sont envoyés le matin de votre arrivée.",
    checkOutInstructions:
      (input.checkOutInstructions || "").trim() ||
      "Merci d'éteindre lumières et clim, de fermer les fenêtres et de laisser les clés à l'endroit prévu.",
    appliancesGuide:
      (input.appliancesGuide || "").trim() ||
      "• Wi-Fi haut débit inclus\n• Cuisine équipée et machine à café à disposition",
    parkingInfo: (input.parkingInfo || "").trim() || "Stationnement public à proximité.",
    houseRules:
      Array.isArray(input.houseRules) && input.houseRules.length > 0
        ? input.houseRules.filter(Boolean)
        : ["Logement non-fumeur.", "Calme souhaité après 22h00.", "Pas de fêtes."],
    localTips: Array.isArray(input.localTips) ? input.localTips : [],
    customSections: Array.isArray(input.customSections) ? input.customSections : [],
    extras: defaultExtras,
    viewsCount: 0,
    chatsCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  store.properties.unshift(created);
  saveLocalStore(store);
  return created;
}

export async function updateProperty(
  slug: string,
  patch: Partial<Property>,
  ownerId?: string
): Promise<Property | null> {
  const admin = createAdminSupabaseClient();
  if (admin && ownerId && ownerId !== "local-demo-host") {
    const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.name !== undefined) dbPatch.name = patch.name.trim();
    if (patch.city !== undefined) dbPatch.city = patch.city.trim();
    if (patch.country !== undefined) dbPatch.country = patch.country.trim();
    if (patch.addressHint !== undefined) dbPatch.address_hint = patch.addressHint.trim();
    if (patch.hostName !== undefined) dbPatch.host_name = patch.hostName.trim();
    if (patch.hostPhone !== undefined) dbPatch.host_phone = patch.hostPhone.trim();
    if (patch.brandName !== undefined) dbPatch.brand_name = patch.brandName?.trim() || null;
    if (patch.whiteLabel !== undefined) dbPatch.white_label = Boolean(patch.whiteLabel);
    if (patch.currency !== undefined) dbPatch.currency = patch.currency;
    if (patch.welcomeMessage !== undefined) dbPatch.welcome_message = patch.welcomeMessage.trim();
    if (patch.wifiName !== undefined) dbPatch.wifi_name = patch.wifiName.trim();
    if (patch.wifiPassword !== undefined) dbPatch.wifi_password = patch.wifiPassword.trim();
    if (patch.checkInTime !== undefined) dbPatch.check_in_time = patch.checkInTime.trim();
    if (patch.checkOutTime !== undefined) dbPatch.check_out_time = patch.checkOutTime.trim();
    if (patch.accessInstructions !== undefined) dbPatch.access_instructions = patch.accessInstructions.trim();
    if (patch.checkOutInstructions !== undefined) dbPatch.check_out_instructions = patch.checkOutInstructions.trim();
    if (patch.appliancesGuide !== undefined) dbPatch.appliances_guide = patch.appliancesGuide.trim();
    if (patch.parkingInfo !== undefined) dbPatch.parking_info = patch.parkingInfo.trim();
    if (patch.houseRules !== undefined) dbPatch.house_rules = patch.houseRules;
    if (patch.localTips !== undefined) dbPatch.local_tips = patch.localTips;
    if (patch.customSections !== undefined) dbPatch.custom_sections = patch.customSections;
    if (patch.extras !== undefined) dbPatch.extras = patch.extras;

    const { data, error } = await admin
      .from("izistay_properties")
      .update(dbPatch)
      .eq("slug", slug)
      .eq("owner_id", ownerId)
      .select("*")
      .maybeSingle();
    if (error && /custom_sections/i.test(error.message)) {
      throw new Error(
        "La colonne custom_sections n'est pas encore créée dans Supabase. Exécutez la migration 003_izistay_custom_sections.sql."
      );
    }
    if (error || !data) return null;
    return mapDbProperty(data as Record<string, unknown>);
  }

  const store = ensureLocalStore();
  const idx = store.properties.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  const current = store.properties[idx];
  const updated: Property = {
    ...current,
    ...patch,
    id: current.id,
    slug: current.slug,
    updatedAt: new Date().toISOString(),
  };
  store.properties[idx] = updated;
  saveLocalStore(store);
  return updated;
}

export async function deleteProperty(slug: string, ownerId?: string): Promise<boolean> {
  const admin = createAdminSupabaseClient();
  if (admin && ownerId && ownerId !== "local-demo-host") {
    const { data, error } = await admin
      .from("izistay_properties")
      .delete()
      .eq("slug", slug)
      .eq("owner_id", ownerId)
      .select("id");
    return !error && Boolean(data && data.length > 0);
  }

  const store = ensureLocalStore();
  const before = store.properties.length;
  store.properties = store.properties.filter((p) => p.slug !== slug);
  if (store.properties.length === before) return false;
  saveLocalStore(store);
  return true;
}

export async function listOrders(ownerId?: string): Promise<ExtraOrder[]> {
  const admin = createAdminSupabaseClient();
  if (admin && ownerId && ownerId !== "local-demo-host") {
    const owned = await listProperties(ownerId);
    const propIds = owned.map((p) => p.id);
    if (propIds.length === 0) return [];
    const { data, error } = await admin
      .from("izistay_extra_orders")
      .select("*")
      .in("property_id", propIds)
      .order("created_at", { ascending: false })
      .limit(200);
    if (!error && data) {
      return data.map((r) => mapDbOrder(r as Record<string, unknown>));
    }
    return [];
  }
  return ensureLocalStore().orders;
}

export async function createOrder(
  input: Omit<ExtraOrder, "id" | "status" | "createdAt">
): Promise<ExtraOrder> {
  const admin = createAdminSupabaseClient();
  if (admin) {
    const { data: propRow } = await admin
      .from("izistay_properties")
      .select("id")
      .eq("slug", input.propertySlug)
      .maybeSingle();

    if (propRow?.id) {
      const { data, error } = await admin
        .from("izistay_extra_orders")
        .insert({
          property_id: propRow.id,
          property_slug: input.propertySlug,
          property_name: input.propertyName,
          extra_id: input.extraId,
          extra_title: input.extraTitle,
          price: input.price,
          currency: input.currency,
          guest_name: input.guestName,
          guest_contact: input.guestContact,
          preferred_time: input.preferredTime,
          note: input.note,
          status: "pending",
        })
        .select("*")
        .single();
      if (!error && data) {
        return mapDbOrder(data as Record<string, unknown>);
      }
    }
  }

  const store = ensureLocalStore();
  const order: ExtraOrder = {
    ...input,
    id: `ord-${crypto.randomUUID().slice(0, 8)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.orders.unshift(order);
  saveLocalStore(store);
  return order;
}

export async function updateOrderStatus(
  orderId: string,
  status: ExtraOrder["status"],
  ownerId?: string
): Promise<ExtraOrder | null> {
  const admin = createAdminSupabaseClient();
  if (admin && ownerId && ownerId !== "local-demo-host") {
    const owned = await listProperties(ownerId);
    const propIds = owned.map((p) => p.id);
    if (propIds.length === 0) return null;
    const { data, error } = await admin
      .from("izistay_extra_orders")
      .update({ status })
      .eq("id", orderId)
      .in("property_id", propIds)
      .select("*")
      .maybeSingle();
    if (error || !data) return null;
    return mapDbOrder(data as Record<string, unknown>);
  }

  const store = ensureLocalStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.status = status;
  saveLocalStore(store);
  return order;
}
