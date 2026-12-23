import {
  pgTable, uuid, text, integer, bigint, numeric, boolean, timestamp, date, jsonb, index, uniqueIndex,
} from "drizzle-orm/pg-core";

export type BilingualText = { km: string; en: string };

export const homepage = pgTable("homepage", {
  locale: text("locale").primaryKey(),
  settings: jsonb("settings").notNull(),
});

export const THEME_PRESET_IDS = ["royal-khmer-gold", "crimson-silk", "lotus-ivory", "emerald-palace", "blush-romduol"] as const;
export const ENTRANCE_STYLES = ["palace-doors", "silk-envelope", "lotus-arch"] as const;
export const PARTICLE_EFFECTS = ["gold-dust", "romduol-petals", "lotus-petals", "none"] as const;
export const KBACH_STYLES = ["angkor-classic", "royal-filigree", "minimal-lotus"] as const;
export const KHMER_DISPLAY_FONTS = ["Moul", "Moulpali", "Taprom"] as const;
export const KHMER_BODY_FONTS = ["Noto Serif Khmer", "Suwannaphum", "Kantumruy Pro"] as const;
export const LATIN_DISPLAY_FONTS = ["Cormorant Garamond", "Playfair Display", "Cinzel"] as const;
export const SECTION_IDS = [
  "hero", "parents", "countdown", "story", "schedule", "venues", "gallery", "rsvp", "gifts", "wishes", "closing",
] as const;
export const GIFT_METHODS = ["cash", "aba_khqr", "bakong_khqr", "acleda", "wing", "other"] as const;

export interface ThemeConfig {
  presetId: (typeof THEME_PRESET_IDS)[number];
  colors: {
    bg: string;
    paper: string;
    ink: string;
    muted: string;
    gold: string;
    goldLight: string;
    accent: string;
    btnBg: string;
    btnInk: string;
  };
  fonts: {
    khmerDisplay: (typeof KHMER_DISPLAY_FONTS)[number];
    khmerBody: (typeof KHMER_BODY_FONTS)[number];
    latinDisplay: (typeof LATIN_DISPLAY_FONTS)[number];
  };
  entranceStyle: (typeof ENTRANCE_STYLES)[number];
  particleEffect: (typeof PARTICLE_EFFECTS)[number];
  birdFlight?: "pair" | "solo" | "none";
  flightSpeed?: "gentle" | "brisk";
  flowerDensity?: "light" | "full";
  qrFrame?: "lotus" | "plain";
  kbachStyle: (typeof KBACH_STYLES)[number];
  useKhmerNumerals: boolean;
}

export type SectionId = (typeof SECTION_IDS)[number];
export interface SectionOrderItem {
  id: SectionId;
  enabled: boolean;
}

export interface KhqrAccountConfig {
  id: string;
  label: string; // e.g. "ABA Bank (Groom)"
  currency: "USD" | "KHR";
  mode: "static_image" | "emvco_dynamic";
  staticQrImageUrl?: string;
  bakongAccountId?: string; // e.g. "sokha_chan@aba"
  merchantName?: string;
  merchantCity?: string;
  accountNumber?: string;
}

export interface ScheduleItem {
  time: string; // "07:00"
  title: BilingualText;
  attire?: BilingualText;
}
export interface ScheduleDay {
  id: string;
  label: BilingualText; // "ថ្ងៃទី១" / "Day 1"
  date: string; // YYYY-MM-DD
  items: ScheduleItem[];
}
export interface StoryMilestone {
  id: string;
  date: string;
  title: BilingualText;
  body: BilingualText;
  photoUrl?: string;
}
export interface Venue {
  id: string;
  kind: "ceremony" | "reception";
  name: BilingualText;
  address: BilingualText;
  time: string;
  mapsUrl: string;
}
export interface GalleryPhoto {
  id: string;
  url: string;
  caption?: string;
}
export interface PersonPair {
  father: BilingualText;
  mother: BilingualText;
}

/** All bilingual couple-facing copy & media for one wedding (stored as jsonb). */
export interface WeddingContent {
  groom: { name: BilingualText; initial: BilingualText };
  bride: { name: BilingualText; initial: BilingualText };
  groomParents: PersonPair;
  brideParents: PersonPair;
  invitationText: BilingualText;
  closingText: BilingualText;
  /** Local start time of the main reception, used for the countdown (Asia/Phnom_Penh). */
  receptionTime: string;
  heroPhotoUrl?: string;
  heroPosition?: { x: number; y: number };
  story: StoryMilestone[];
  schedule: ScheduleDay[];
  venues: Venue[];
  gallery: GalleryPhoto[];
  videoUrl?: string;
}

// ---------------------------------------------------------------- Better Auth
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()).notNull(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---------------------------------------------------------------- Wedding domain
export const weddings = pgTable("weddings", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  status: text("status", { enum: ["draft", "published", "archived"] }).notNull().default("draft"),
  primaryLocale: text("primary_locale", { enum: ["km", "en"] }).notNull().default("km"),
  weddingDate: date("wedding_date").notNull(),
  themeConfig: jsonb("theme_config").$type<ThemeConfig>().notNull(),
  sectionsConfig: jsonb("sections_config").$type<SectionOrderItem[]>().notNull(),
  content: jsonb("content").$type<WeddingContent>().notNull(),
  khqrAccounts: jsonb("khqr_accounts").$type<KhqrAccountConfig[]>().notNull().default([]),
  musicUrl: text("music_url"),
  musicTitle: text("music_title"),
  autoApproveWishes: boolean("auto_approve_wishes").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
}, (t) => [index("weddings_owner_idx").on(t.ownerId)]);

export const banquetTables = pgTable("banquet_tables", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  tableNumber: integer("table_number").notNull(),
  label: text("label").notNull(),
  capacity: integer("capacity").notNull().default(10),
  zone: text("zone").default("main"),
}, (t) => [uniqueIndex("tables_wedding_number_idx").on(t.weddingId, t.tableNumber)]);

export const guests = pgTable(
  "guests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
    tableId: uuid("table_id").references(() => banquetTables.id, { onDelete: "set null" }),
    inviteToken: text("invite_token").notNull(),
    honorific: text("honorific").notNull().default("លោក/លោកស្រី"),
    fullName: text("full_name").notNull(),
    side: text("side", { enum: ["groom", "bride", "mutual"] }).notNull().default("mutual"),
    groupTag: text("group_tag").notNull().default("friends"),
    phone: text("phone"),
    telegramHandle: text("telegram_handle"),
    maxPartySize: integer("max_party_size").notNull().default(2),
    openedAt: timestamp("opened_at"),
    openCount: integer("open_count").notNull().default(0),
    checkedInAt: timestamp("checked_in_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("guests_wedding_token_idx").on(t.weddingId, t.inviteToken),
    index("guests_wedding_idx").on(t.weddingId),
  ],
);

export const rsvps = pgTable("rsvps", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  // one RSVP per invited guest; anonymous (no-token) RSVPs have a null guest
  guestId: uuid("guest_id").unique().references(() => guests.id, { onDelete: "set null" }),
  responderName: text("responder_name").notNull(),
  attendance: text("attendance", { enum: ["attending", "declined", "maybe"] }).notNull(),
  partySize: integer("party_size").notNull().default(1),
  sessionChoice: text("session_choice", { enum: ["morning", "evening", "both"] }).notNull().default("evening"),
  dietaryNote: text("dietary_note"),
  qrPassCode: text("qr_pass_code").notNull().unique(),
  checkedInAt: timestamp("checked_in_at"),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
}, (t) => [index("rsvps_wedding_idx").on(t.weddingId)]);

export const wishes = pgTable("wishes", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull(),
  message: text("message").notNull(),
  approved: boolean("approved").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("wishes_wedding_idx").on(t.weddingId, t.createdAt)]);

export const giftsLedger = pgTable("gifts_ledger", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: uuid("wedding_id").notNull().references(() => weddings.id, { onDelete: "cascade" }),
  guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
  giverName: text("giver_name").notNull(),
  amountUsd: numeric("amount_usd", { precision: 10, scale: 2 }).notNull().default("0.00"),
  amountKhr: bigint("amount_khr", { mode: "number" }).notNull().default(0),
  method: text("method", { enum: GIFT_METHODS }).notNull().default("cash"),
  note: text("note"),
  recordedBy: text("recorded_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("gifts_wedding_idx").on(t.weddingId)]);

export type Wedding = typeof weddings.$inferSelect;
export type Guest = typeof guests.$inferSelect;
export type BanquetTable = typeof banquetTables.$inferSelect;
export type Rsvp = typeof rsvps.$inferSelect;
export type Wish = typeof wishes.$inferSelect;
export type Gift = typeof giftsLedger.$inferSelect;
