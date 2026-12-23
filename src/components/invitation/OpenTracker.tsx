"use client";

import { useEffect } from "react";

/**
 * Logs a personalised-link open from the browser (not during SSR), so Telegram/Facebook
 * link-preview crawlers don't inflate open counts. Once per tab session.
 */
export function OpenTracker({ slug, token }: { slug: string; token: string }) {
  useEffect(() => {
    const key = `opened:${slug}:${token}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void fetch(`/api/public/${slug}/open`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      keepalive: true,
    });
  }, [slug, token]);
  return null;
}
