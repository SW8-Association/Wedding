"use client";

import { createContext, useContext } from "react";
import type { BilingualText } from "@/db/schema";
import { localizeDigits } from "@/lib/khmer/lunar-date";
import { INVITE_COPY, type InviteCopy } from "./copy";
import type { InvitationData, InvitationGuest, Locale } from "./types";

export interface InvitationCtx {
  data: InvitationData;
  locale: Locale;
  guest: InvitationGuest | null;
  preview: boolean;
  t: InviteCopy;
  /** Pick the viewer's language, falling back to the other one if empty. */
  bi: (text: BilingualText | undefined) => string;
  num: (n: string | number) => string;
}

const Ctx = createContext<InvitationCtx | null>(null);

export function makeInvitationCtx(data: InvitationData, locale: Locale, guest: InvitationGuest | null, preview: boolean): InvitationCtx {
  const other: Locale = locale === "km" ? "en" : "km";
  return {
    data, locale, guest, preview,
    t: INVITE_COPY[locale],
    bi: (text) => (text ? text[locale] || text[other] || "" : ""),
    num: (n) => localizeDigits(n, locale, data.theme.useKhmerNumerals),
  };
}

export const InvitationProvider = Ctx.Provider;

export function useInvitation(): InvitationCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInvitation must be used inside <InvitationRenderer>");
  return v;
}
