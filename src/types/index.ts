export type UserRole = "professional" | "client";

// Canonical trade taxonomy (aligned with the mobile app), keyed by SEO slug.
// web_profiles.trade stores the slug. Order here drives the directory index.
export const TRADE_LABELS = {
  "electrician": "Electrician",
  "instalator-sanitar": "Instalator Sanitar",
  "instalator-termic": "Instalator Termic",
  "instalator-gaze": "Instalator Gaze",
  "constructor-zidar": "Constructor / Zidar",
  "dulgher-fierar-betonist": "Dulgher / Fierar-Betonist",
  "izolator": "Izolator",
  "zugrav": "Zugrav",
  "faiantar-mozaicar": "Faianțar / Mozaicar",
  "parchetar": "Parchetar",
  "montator-gips-carton": "Montator Gips-Carton",
  "climatizare-hvac": "Specialist Climatizare / HVAC",
  "frigotehnist": "Frigotehnist",
  "tamplar": "Tâmplar",
  "montator-usi-ferestre": "Montator Uși / Ferestre",
  "geamgiu-sticlar": "Geamgiu / Sticlar",
  "specialist-mobila": "Specialist Mobilă",
  "acoperisuri-tinichigiu": "Montator Acoperișuri / Tinichigiu",
  "pavator": "Pavator",
  "peisagist-gradinar": "Peisagist / Grădinar",
  "fantanar-putar": "Fântânar / Puțar",
  "mecanic-auto": "Mecanic Auto",
  "electrician-auto": "Electrician Auto",
  "tinichigiu-auto": "Tinichigiu Auto",
  "vopsitor-auto": "Vopsitor Auto",
  "vulcanizator": "Vulcanizator",
  "sudor": "Sudor",
  "lacatus-mecanic": "Lăcătuș Mecanic",
  "alpinist-utilitar": "Alpinist Utilitar",
  "specialist-curatenie": "Specialist Curățenie",
  "curatator-haine": "Curățător Haine",
  "curatator-tapiterii-covoare": "Curățător Tapițerii / Covoare",
  "alte-servicii": "Alte servicii",
} as const;

export type TradeType = keyof typeof TRADE_LABELS;

export type ProjectStatus =
  | "lead"
  | "pending"
  | "scheduled"
  | "active"
  | "pending_review"
  | "closed";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  lead: "Lead",
  pending: "În așteptare",
  scheduled: "Programat",
  active: "Activ",
  pending_review: "Recepție finală",
  closed: "Finalizat",
};

export type PaymentStatus = "unpaid" | "partial" | "paid";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Neachitat",
  partial: "Parțial achitat",
  paid: "Achitat",
};

export type CommunicationTone = "tu" | "dumneavoastra";

export interface Profile {
  id: string;
  user_id: string;
  display_name: string;
  trade: TradeType;
  trades: TradeType[];
  city: string;
  county: string;
  country: string;
  bio: string | null;
  phone: string | null;
  /** Where inbound client requests (lead emails) are delivered. Falls back to account email when empty. */
  notification_email: string | null;
  portfolio_urls: string[];
  avatar_url: string | null;
  // Privacy toggles for public directory
  is_name_public: boolean;
  is_trade_public: boolean;
  is_city_public: boolean;
  is_bio_public: boolean;
  is_phone_public: boolean;
  is_portfolio_public: boolean;
  is_avatar_public: boolean;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface UserMeta {
  id: string;
  user_id: string;
  role: UserRole;
  quote_count: number;
  contract_count: number;
  is_pro: boolean;
  is_lifetime_tester: boolean;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string | null;
  onboarding_completed: boolean;
  preferred_currency: "RON" | "EUR" | "GBP";
  communication_tone: CommunicationTone;
}

export interface Client {
  id: string;
  professional_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  is_company: boolean;
  tax_id: string | null;
  notes: string | null;
  created_at: string;
}

export interface PricebookItem {
  id: string;
  professional_id: string;
  trade: TradeType;
  name: string;
  unit: string;
  unit_price: number;
  vat_rate: number;
  is_active: boolean;
}

export interface QuoteItem {
  pricebook_item_id: string | null;
  name: string;
  unit: string;
  quantity: number;
  unit_price: number;
  vat_rate: number;
}

export interface Quote {
  id: string;
  professional_id: string;
  client_id: string;
  client?: Client;
  items: QuoteItem[];
  subtotal: number;
  vat_total: number;
  total: number;
  currency: "RON" | "EUR" | "GBP";
  communication_tone: CommunicationTone;
  notes: string | null;
  valid_until: string | null;
  status: "draft" | "sent" | "accepted" | "rejected";
  created_at: string;
}

export interface Project {
  id: string;
  professional_id: string;
  client_id: string;
  quote_id: string | null;
  client?: Client;
  title: string;
  description: string | null;
  status: ProjectStatus;
  payment_status: PaymentStatus;
  scheduled_date: string | null;
  total_value: number;
  amount_paid: number;
  currency: "RON" | "EUR" | "GBP";
  follow_up_at: string | null;
  photo_urls: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}
