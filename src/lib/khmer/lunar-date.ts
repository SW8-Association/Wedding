import momentkh from "@thyrith/momentkh";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

const KHMER_SOLAR_MONTHS = [
  "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
];
const KHMER_WEEKDAYS = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];

export function toKhmerDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

/** Use Khmer digits when the locale is km and the couple enabled them. */
export function localizeDigits(input: string | number, locale: string, useKhmerNumerals = true): string {
  return locale === "km" && useKhmerNumerals ? toKhmerDigits(input) : String(input);
}

function parseIsoDate(isoDate: string): [number, number, number] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) throw new Error(`Invalid ISO date: ${isoDate}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** e.g. "ថ្ងៃអាទិត្យ ៦កើត ខែផល្គុន ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩" */
export function formatKhmerLunarDate(isoDate: string): string {
  const [y, m, d] = parseIsoDate(isoDate);
  return momentkh.format(momentkh.fromGregorian(y, m, d), "ថ្ងៃW dN ខែm ឆ្នាំa e ព.ស. b");
}

/** e.g. "ថ្ងៃអាទិត្យ ទី២២ ខែកុម្ភៈ ឆ្នាំ២០២៦" */
export function formatKhmerSolarDate(isoDate: string): string {
  const [y, m, d] = parseIsoDate(isoDate);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `ថ្ងៃ${KHMER_WEEKDAYS[weekday]} ទី${toKhmerDigits(d)} ខែ${KHMER_SOLAR_MONTHS[m - 1]} ឆ្នាំ${toKhmerDigits(y)}`;
}

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EN_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** e.g. "Sunday, 22 February 2026" — hand-rolled so server & browser ICU can't disagree (hydration). */
export function formatEnglishDate(isoDate: string): string {
  const [y, m, d] = parseIsoDate(isoDate);
  return `${EN_WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${EN_MONTHS[m - 1]} ${y}`;
}

export function formatSolarDate(isoDate: string, locale: string): string {
  return locale === "km" ? formatKhmerSolarDate(isoDate) : formatEnglishDate(isoDate);
}

/** Wedding events are always in Cambodia time (UTC+7, no DST). */
export function cambodiaDateTime(isoDate: string, time = "00:00"): Date {
  return new Date(`${isoDate}T${/^\d{2}:\d{2}$/.test(time) ? time : "00:00"}:00+07:00`);
}

export function countdownParts(target: Date, now: Date = new Date()) {
  const ms = Math.max(0, target.getTime() - now.getTime());
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}
