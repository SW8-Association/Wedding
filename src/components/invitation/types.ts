import type { KhqrAccountConfig, SectionOrderItem, ThemeConfig, WeddingContent } from "@/db/schema";

/** Serializable invitation payload shared by /w/[slug], the customizer preview and the landing showcase. */
export interface InvitationData {
  slug: string;
  weddingDate: string;
  theme: ThemeConfig;
  sections: SectionOrderItem[];
  content: WeddingContent;
  khqrAccounts: KhqrAccountConfig[];
  musicUrl: string | null;
  musicTitle: string | null;
}

export interface InvitationRsvp {
  attendance: "attending" | "declined" | "maybe";
  partySize: number;
  sessionChoice: "morning" | "evening" | "both";
  dietaryNote: string | null;
  qrPassCode: string | null;
}

export interface InvitationGuest {
  token: string;
  honorific: string;
  fullName: string;
  maxPartySize: number;
  rsvp: InvitationRsvp | null;
}

export interface WishView {
  id: string;
  authorName: string;
  message: string;
  createdAt: string;
}

export type Locale = "km" | "en";
