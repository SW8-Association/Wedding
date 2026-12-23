import type { ScheduleDay, SectionOrderItem, WeddingContent } from "@/db/schema";
import { SECTION_IDS } from "@/db/schema";

const ATTIRE_TRADITIONAL = { km: "សម្លៀកបំពាក់ប្រពៃណីខ្មែរ", en: "Traditional Khmer attire" };
const ATTIRE_FORMAL = { km: "សម្លៀកបំពាក់ផ្លូវការ", en: "Formal attire" };

/** Authentic two-day Khmer wedding programme. Day 1 is the eve (monks' blessing). */
export function traditionalKhmerSchedule(weddingDate: string): ScheduleDay[] {
  const d = new Date(`${weddingDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  const eve = d.toISOString().slice(0, 10);
  return [
    {
      id: "day-1",
      label: { km: "ថ្ងៃទី១", en: "Day 1" },
      date: eve,
      items: [
        { time: "16:00", title: { km: "ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត", en: "Monks' Blessing Chant (Sout Mon)" }, attire: ATTIRE_TRADITIONAL },
        { time: "18:00", title: { km: "ពិសាភោជនាហារពេលល្ងាច", en: "Family Dinner" } },
      ],
    },
    {
      id: "day-2",
      label: { km: "ថ្ងៃទី២", en: "Day 2" },
      date: weddingDate,
      items: [
        { time: "06:30", title: { km: "ពិធីហែជំនូន", en: "Gift Procession (Hae Chamnoun)" }, attire: ATTIRE_TRADITIONAL },
        { time: "07:30", title: { km: "ពិធីសែនដូនតា", en: "Ancestor Offering (Sen Doun Ta)" } },
        { time: "08:30", title: { km: "ពិធីកាត់សក់", en: "Hair-Cutting Ceremony (Kat Sak)" } },
        { time: "10:00", title: { km: "ពិធីសំពះផ្ទឹម បង្វិលពពិល និងចងដៃ", en: "Sampeah Phteum, Bangvil Popil & Knot-Tying (Chong Dai)" }, attire: ATTIRE_TRADITIONAL },
        { time: "11:30", title: { km: "ពិធីពិសាភោជនាហារថ្ងៃត្រង់", en: "Wedding Luncheon" } },
        { time: "17:00", title: { km: "ពិធីទទួលបដិសណ្ឋារកិច្ច និងពិសាភោជនាហារពេលល្ងាច", en: "Evening Reception & Banquet" }, attire: ATTIRE_FORMAL },
      ],
    },
  ];
}

export const DEFAULT_INVITATION_TEXT = {
  km: "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធិពរជ័យ សិរីសួស្តី ជ័យមង្គល ក្នុងពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស-កូនស្រី របស់យើងខ្ញុំ។",
  en: "We are honoured to request the gracious presence of Your Excellency, Lok Chumteav, Ladies and Gentlemen to join us as guests of honour and bestow your blessings upon the wedding of our beloved son and daughter.",
};

export const DEFAULT_CLOSING_TEXT = {
  km: "សូមអភ័យទោសចំពោះការខកខានមិនបានជូនលិខិតអញ្ជើញនេះដោយផ្ទាល់ដៃ។ វត្តមានរបស់ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា គឺជាកិត្តិយសដ៏ខ្ពង់ខ្ពស់សម្រាប់គ្រួសារយើងខ្ញុំ។ សូមអរគុណ!",
  en: "Please forgive us for not delivering this invitation to you in person. Your presence would be the greatest honour for our families. Thank you!",
};

export const BLESSING_CHIPS = [
  { km: "សូមជូនពរគូស្វាមីភរិយាថ្មី សូមមានសុភមង្គល និងស្រឡាញ់គ្នារហូតដល់ចាស់កោងខ្នង។", en: "Wishing the newlyweds a lifetime of love and happiness." },
  { km: "សូមឱ្យគូស្វាមីភរិយាជួបតែសេចក្តីសុខ សុវត្ថិភាព និងវិបុលសម្បត្តិ។", en: "May your marriage be blessed with peace, health and prosperity." },
  { km: "សូមអបអរសាទរ! សូមឱ្យស្នេហាដ៏ផ្អែមល្ហែមនេះនៅស្ថិតស្ថេររហូតទៅ។", en: "Congratulations! May your sweet love last forever." },
] as const;

export function defaultSections(): SectionOrderItem[] {
  return SECTION_IDS.map((id) => ({ id, enabled: true }));
}

export function defaultWeddingContent(weddingDate: string): WeddingContent {
  return {
    groom: { name: { km: "កូនកំលោះ", en: "Groom" }, initial: { km: "ក", en: "G" } },
    bride: { name: { km: "កូនក្រមុំ", en: "Bride" }, initial: { km: "ក", en: "B" } },
    groomParents: { father: { km: "", en: "" }, mother: { km: "", en: "" } },
    brideParents: { father: { km: "", en: "" }, mother: { km: "", en: "" } },
    invitationText: DEFAULT_INVITATION_TEXT,
    closingText: DEFAULT_CLOSING_TEXT,
    receptionTime: "17:00",
    story: [],
    schedule: traditionalKhmerSchedule(weddingDate),
    venues: [],
    gallery: [],
  };
}
