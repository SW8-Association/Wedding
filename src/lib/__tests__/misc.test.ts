import { describe, expect, it } from "vitest";
import km from "../../../messages/km.json";
import en from "../../../messages/en.json";
import { INVITE_COPY } from "@/components/invitation/copy";
import { toVideoEmbed } from "@/components/invitation/sections/GallerySection";
import { rateLimit } from "../rate-limit";
import { normalizeHonorific, telegramShareUrl } from "../khmer/honorifics";

const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`])).sort();

describe("translations", () => {
  it("Khmer and English UI messages define exactly the same keys", () => {
    expect(keys(km)).toEqual(keys(en));
  });
  it("invitation copy is complete in both languages", () => {
    expect(Object.keys(INVITE_COPY.km).sort()).toEqual(Object.keys(INVITE_COPY.en).sort());
  });
});

describe("rateLimit", () => {
  it("allows up to max hits per window, then blocks until the window passes", () => {
    const key = `t-${Math.random()}`;
    expect([1, 2, 3].map((i) => rateLimit(key, 3, 1000, i))).toEqual([true, true, true]);
    expect(rateLimit(key, 3, 1000, 500)).toBe(false);
    expect(rateLimit(key, 3, 1000, 1002)).toBe(true);
  });
});

describe("toVideoEmbed", () => {
  it("converts YouTube and Vimeo page links, rejects others", () => {
    expect(toVideoEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(toVideoEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(toVideoEmbed("https://vimeo.com/123456")).toBe("https://player.vimeo.com/video/123456");
    expect(toVideoEmbed("https://evil.example/video")).toBeNull();
    expect(toVideoEmbed("")).toBeNull();
  });
});

describe("honorifics", () => {
  it("normalizes English or Khmer honorifics and defaults blanks", () => {
    expect(normalizeHonorific("h.e.")).toBe("ឯកឧត្តម");
    expect(normalizeHonorific("")).toBe("លោក/លោកស្រី");
    expect(normalizeHonorific("ព្រះតេជព្រះគុណ")).toBe("ព្រះតេជព្រះគុណ"); // custom honorifics pass through
  });
  it("builds an encoded Telegram share URL", () => {
    expect(telegramShareUrl("https://x.test/w/a?g=1", "សួស្តី")).toBe("https://t.me/share/url?url=https%3A%2F%2Fx.test%2Fw%2Fa%3Fg%3D1&text=%E1%9E%9F%E1%9E%BD%E1%9E%9F%E1%9F%92%E1%9E%8F%E1%9E%B8");
  });
});
