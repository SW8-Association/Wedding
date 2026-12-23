export const HONORIFICS = [
  { km: "ឯកឧត្តម", en: "H.E." },
  { km: "លោកជំទាវ", en: "Lok Chumteav" },
  { km: "ឯកឧត្តម និងលោកជំទាវ", en: "H.E. & Lok Chumteav" },
  { km: "បណ្ឌិត", en: "Dr." },
  { km: "លោក", en: "Mr." },
  { km: "លោកស្រី", en: "Mrs." },
  { km: "លោក/លោកស្រី", en: "Mr. & Mrs." },
  { km: "អ្នកនាង", en: "Ms." },
  { km: "កញ្ញា", en: "Miss" },
] as const;

/** Translate a stored honorific to the viewer's language; unknown/custom honorifics pass through. */
export function localizeHonorific(honorific: string, locale: string): string {
  const h = HONORIFICS.find((x) => x.km === honorific || x.en === honorific);
  if (!h) return honorific;
  return locale === "km" ? h.km : h.en;
}

/** Normalise an imported honorific (Khmer or English, any case) to the canonical Khmer value. */
export function normalizeHonorific(input: string | undefined | null): string {
  const v = (input ?? "").trim();
  if (!v) return "លោក/លោកស្រី";
  const h = HONORIFICS.find((x) => x.km === v || x.en.toLowerCase() === v.toLowerCase());
  return h ? h.km : v;
}

export function formatGuestName(honorific: string, fullName: string, locale: string): string {
  return `${localizeHonorific(honorific, locale)} ${fullName}`.trim();
}

export function buildInviteMessage(params: {
  locale: string;
  guestName: string;
  coupleNames: string;
  dateText: string;
  url: string;
}): string {
  const { locale, guestName, coupleNames, dateText, url } = params;
  if (locale === "km") {
    return `សូមគោរពអញ្ជើញ ${guestName} ចូលរួមជាភ្ញៀវកិត្តិយស ក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍របស់ ${coupleNames} នៅ${dateText}។\nសូមចុចតំណភ្ជាប់ខាងក្រោម ដើម្បីបើកធៀបការ៖\n${url}`;
  }
  return `Dear ${guestName},\nYou are cordially invited to the wedding of ${coupleNames} on ${dateText}.\nOpen your invitation here:\n${url}`;
}

export function telegramShareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}
