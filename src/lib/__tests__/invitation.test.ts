import { describe, expect, it } from "vitest";
import { signReceipt, verifyReceipt } from "@/server/rsvp-receipt";
import { hasReceptionPass } from "../rsvp-pass";
import { demoContent, resolveDemoPhotos } from "../demo-content";
import { parseGiftAmount } from "../khmer/gift-amount";
import { buildKhqrString } from "../khmer/khqr";
import { publicGiftSchema } from "../validators/operations";
import { contentSchema } from "../validators/wedding";
import { THEME_PRESETS } from "../theme/presets";
import { themeToCssVars } from "../theme/tokens";

describe("invitation replies", () => {
  it("accepts only the original anonymous receipt for this wedding", () => {
    const id = "40ad75b6-78a4-4ce6-928b-41e2bf599284";
    const receipt = signReceipt("one", id, "test");
    expect(verifyReceipt("one", receipt, "test")).toBe(id);
    expect(verifyReceipt("two", receipt, "test")).toBeNull();
    expect(verifyReceipt("one", receipt.replace(/^4/, "5"), "test")).toBeNull();
    expect(verifyReceipt("one", receipt.slice(0,-1), "test")).toBeNull();
    expect(verifyReceipt("one", receipt, "different")).toBeNull();
  });

  it.each(["morning", "evening", "both"])("applies reception eligibility for %s", sessionChoice => {
    for (const attendance of ["attending", "maybe", "declined"]) {
      expect(hasReceptionPass({ attendance, sessionChoice })).toBe(attendance === "attending" && sessionChoice !== "morning");
    }
  });
});

describe("gift details", () => {
  it("distinguishes blank from invalid and rejects silent rounding", () => {
    expect(parseGiftAmount("", "KHR")).toBeUndefined();
    expect(parseGiftAmount("12.50", "USD")).toBe(12.5);
    expect(parseGiftAmount("12000", "KHR")).toBe(12000);
    for (const value of ["12.5", "1.2.3", "-12", "5e2", "0", "4000000001"]) {
      expect(parseGiftAmount(value, "KHR")).toBeNull();
    }
    expect(parseGiftAmount("4.123", "USD")).toBeNull();
    const notify = { giverName: "Test", method: "aba_khqr", amount: 2.5 };
    expect(publicGiftSchema.safeParse({ ...notify, currency: "KHR" }).success).toBe(false);
    expect(publicGiftSchema.safeParse({ ...notify, currency: "USD" }).success).toBe(true);
  });
  it("exposes the dynamic expiration and leaves open codes untimed", () => {
    const input = { accountID: "demo@aba", merchantName: "Demo", currency: "USD" as const };
    expect(buildKhqrString(input).expiresAt).toBeNull();
    const start = Date.now();
    const { expiresAt } = buildKhqrString({ ...input, amount: 10 });
    expect(expiresAt).toBeGreaterThanOrEqual(start + 900000);
    expect(expiresAt).toBeLessThanOrEqual(Date.now() + 900000);
  });
});

describe("media and palettes", () => {
  it("updates only demo placeholders and preserves the selected crop", () => {
    const content = demoContent();
    content.heroPhotoUrl = "/media/demo/demo-2.webp";
    content.gallery[0].url = "/media/real/photo.webp";
    const resolved = resolveDemoPhotos(content);
    expect(resolved.heroPhotoUrl).toBe("/demo/demo-2.webp");
    expect(resolved.gallery[0].url).toBe(content.gallery[0].url);
    expect(contentSchema.safeParse({ ...resolved, heroPosition: { x: 0, y: 100 } }).success).toBe(true);
    expect(contentSchema.safeParse({ ...resolved, heroPosition: { x: -1, y: 50 } }).success).toBe(false);
  });
  it.each(Object.values(THEME_PRESETS))("keeps small text readable for $name.en", ({ theme }) => {
    const vars = themeToCssVars(theme) as Record<string,string>;
    function lightness(key: string) {
      const channels = vars["--w-"+key].slice(1).match(/../g)!.map(c => Number.parseInt(c, 16)/255)
        .map(v => v <= 0.04045 ? v / 12.92 : ((v+0.055)/1.055)**2.4);
      return channels[0]*.2126 + channels[1]*.7152 + channels[2]*.0722;
    }
    for (const [a,b] of [["ink","paper"],["muted","paper"],["type-gold","paper"],["btn-ink","btn-bg"]]) {
      const [low,high] = [lightness(a),lightness(b)].sort((x,y)=>x-y);
      expect((high+.05)/(low+.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
