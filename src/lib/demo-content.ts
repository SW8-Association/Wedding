import type { KhqrAccountConfig, WeddingContent } from "@/db/schema";
import { DEFAULT_CLOSING_TEXT, DEFAULT_INVITATION_TEXT, traditionalKhmerSchedule } from "@/lib/khmer/ceremony-presets";

export const DEMO_SLUG = "sokha-and-dara";
export const DEMO_DATE = "2027-02-21";
export const DEMO_PHOTOS = [1, 2, 3, 4, 5, 6].map((i) => `/demo/demo-${i}.webp`);
export const DEMO_MUSIC = "/media/demo/demo-melody.wav";

/** The royal Khmer sample wedding used by the seed script and the landing-page showcase. */
export function demoContent(photos: string[] = DEMO_PHOTOS): WeddingContent {
  return {
    groom: { name: { km: "ចាន់ សុខា", en: "Chan Sokha" }, initial: { km: "ស", en: "S" } },
    bride: { name: { km: "លី ដារ៉ា", en: "Ly Dara" }, initial: { km: "ដ", en: "D" } },
    groomParents: { father: { km: "លោក ចាន់ វណ្ណៈ", en: "Mr. Chan Vannak" }, mother: { km: "លោកស្រី សុខ ចាន់ធី", en: "Mrs. Sok Chanthy" } },
    brideParents: { father: { km: "លោក លី សុភ័ក្រ", en: "Mr. Ly Sopheak" }, mother: { km: "លោកស្រី ម៉ៅ ស្រីមុំ", en: "Mrs. Mao Sreymom" } },
    invitationText: DEFAULT_INVITATION_TEXT,
    closingText: DEFAULT_CLOSING_TEXT,
    receptionTime: "17:00",
    heroPhotoUrl: photos[1],
    story: [
      { id: "met", date: "2019", title: { km: "ជួបគ្នាលើកដំបូង", en: "How We Met" }, body: { km: "យើងបានជួបគ្នានៅសាកលវិទ្យាល័យភូមិន្ទភ្នំពេញ ក្នុងថ្ងៃភ្លៀងមួយ។", en: "We met on a rainy afternoon at the Royal University of Phnom Penh." }, photoUrl: photos[0] },
      { id: "engaged", date: "2025", title: { km: "ពិធីភ្ជាប់ពាក្យ", en: "Our Engagement" }, body: { km: "ក្រុមគ្រួសារទាំងសងខាងបានជួបជុំគ្នា ធ្វើពិធីភ្ជាប់ពាក្យយ៉ាងកក់ក្តៅ។", en: "Both families gathered for a warm traditional engagement ceremony." }, photoUrl: photos[2] },
      { id: "wedding", date: "2027", title: { km: "ថ្ងៃមង្គលការ", en: "Our Wedding Day" }, body: { km: "ហើយឥឡូវនេះ យើងសូមអញ្ជើញអ្នកមកចូលរួមអបអរសាទរជាមួយយើង។", en: "And now we invite you to celebrate with us." } },
    ],
    schedule: traditionalKhmerSchedule(DEMO_DATE),
    venues: [
      { id: "home", kind: "ceremony", name: { km: "គេហដ្ឋានខាងកូនក្រមុំ", en: "Bride's Family Home" }, address: { km: "ផ្ទះលេខ ២៥ ផ្លូវ ៣០៨ សង្កាត់បឹងកេងកង១ ខណ្ឌបឹងកេងកង រាជធានីភ្នំពេញ", en: "#25, Street 308, Boeng Keng Kang 1, Phnom Penh" }, time: "06:30", mapsUrl: "https://maps.google.com/?q=11.5532,104.9282" },
      { id: "hall", kind: "reception", name: { km: "មជ្ឈមណ្ឌលសន្និបាត និងពិព័រណ៍ កោះពេជ្រ", en: "Diamond Island Convention & Exhibition Center" }, address: { km: "កោះពេជ្រ ខណ្ឌចំការមន រាជធានីភ្នំពេញ", en: "Koh Pich, Chamkar Mon, Phnom Penh" }, time: "17:00", mapsUrl: "https://maps.google.com/?q=11.5450,104.9390" },
    ],
    gallery: photos.map((url, i) => ({ id: `p${i + 1}`, url, caption: "" })),
    videoUrl: "",
  };
}

export const DEMO_KHQR_ACCOUNTS: KhqrAccountConfig[] = [
  { id: "aba-usd", label: "ABA Bank (Groom) — USD", currency: "USD", mode: "emvco_dynamic", bakongAccountId: "sokha_chan@aba", merchantName: "CHAN SOKHA", merchantCity: "Phnom Penh", accountNumber: "000 123 456" },
  { id: "aba-khr", label: "ABA Bank (Bride) — KHR", currency: "KHR", mode: "emvco_dynamic", bakongAccountId: "dara_ly@aba", merchantName: "LY DARA", merchantCity: "Phnom Penh", accountNumber: "000 654 321" },
];

/** Upgrade only original placeholder URLs on the sample. Leave custom uploads and captions intact. */
export function resolveDemoPhotos(content: WeddingContent): WeddingContent {
  const resolve = (url: string) => url.replace(/^\/media(\/demo\/demo-[1-6]\.webp)$/, "$1");
  return {
    ...content,
    heroPhotoUrl: content.heroPhotoUrl && resolve(content.heroPhotoUrl),
    story: content.story.map(m => ({ ...m, photoUrl: m.photoUrl && resolve(m.photoUrl) })),
    gallery: content.gallery.map(p => ({
      ...p, url: resolve(p.url),
      caption: resolve(p.url) !== p.url && /^Pre-wedding [1-6]$/.test(p.caption ?? "") ? "" : p.caption,
    })),
  };
}
