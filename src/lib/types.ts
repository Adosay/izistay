export type GuestLang = "fr" | "en" | "es" | "de" | "it" | "ar";

export interface ExtraItem {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: "EUR" | "USD" | "XOF";
  icon: string;
  enabled: boolean;
}

export interface LocalTip {
  id: string;
  category: "restaurant" | "supermarket" | "transport" | "attraction" | "pharmacy";
  name: string;
  distance: string;
  note: string;
}

export interface CustomSection {
  id: string;
  icon: string;
  title: string;
  content: string;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  addressHint: string;
  hostName: string;
  hostPhone: string;
  brandName?: string;
  whiteLabel: boolean;
  currency: "EUR" | "USD" | "XOF";
  welcomeMessage: string;
  wifiName: string;
  wifiPassword: string;
  checkInTime: string;
  checkOutTime: string;
  accessInstructions: string;
  checkOutInstructions: string;
  appliancesGuide: string;
  parkingInfo: string;
  houseRules: string[];
  localTips: LocalTip[];
  customSections: CustomSection[];
  extras: ExtraItem[];
  viewsCount: number;
  chatsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExtraOrder {
  id: string;
  propertyId: string;
  propertySlug: string;
  propertyName: string;
  extraId: string;
  extraTitle: string;
  price: number;
  currency: "EUR" | "USD" | "XOF";
  guestName: string;
  guestContact: string;
  preferredTime: string;
  note: string;
  status: "pending" | "confirmed" | "declined";
  createdAt: string;
}

export interface StoreData {
  properties: Property[];
  orders: ExtraOrder[];
}
