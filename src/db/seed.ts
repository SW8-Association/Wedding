/**
 * Seeds a complete bilingual royal Khmer demo wedding ("sokha-and-dara").
 * Idempotent: removes the previous demo host (cascade) and recreates everything.
 * Run: pnpm db:seed
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db, pool } from "./index";
import { account, banquetTables, giftsLedger, guests, rsvps, user, weddings, wishes } from "./schema";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { BLESSING_CHIPS, defaultSections } from "@/lib/khmer/ceremony-presets";
import { DEMO_DATE, DEMO_KHQR_ACCOUNTS, DEMO_MUSIC, DEMO_SLUG, demoContent } from "@/lib/demo-content";

const DEMO_EMAIL = "host@example.com";
const DEMO_PASSWORD = "wedding-demo-2026";
const SLUG = DEMO_SLUG;
const WEDDING_DATE = DEMO_DATE;

/** A gentle 24s pentatonic arpeggio WAV so the music disc is testable offline (not a real Pinpeat recording). */
async function writeDemoAudio(file: string) {
  await mkdir(path.dirname(file), { recursive: true });
  const rate = 22050, seconds = 24, n = rate * seconds;
  const notes = [392, 440, 523.25, 587.33, 659.25, 587.33, 523.25, 440]; // G A C D E — Khmer-style pentatonic
  const data = Buffer.alloc(44 + n * 2);
  data.write("RIFF", 0); data.writeUInt32LE(36 + n * 2, 4); data.write("WAVE", 8);
  data.write("fmt ", 12); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write("data", 36); data.writeUInt32LE(n * 2, 40);
  const noteLen = rate * 0.5;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / noteLen), t = (i % noteLen) / rate;
    const f = notes[k % notes.length] * (Math.floor(k / 16) % 2 ? 0.5 : 1);
    const env = Math.exp(-3.2 * t);
    const s = env * (0.6 * Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t) + 0.1 * Math.sin(6 * Math.PI * f * t));
    const fade = Math.min(1, i / rate, (n - i) / rate);
    data.writeInt16LE(Math.round(s * fade * 0.35 * 32767), 44 + i * 2);
  }
  await writeFile(file, data);
}

const GUESTS: [string, string, "groom" | "bride" | "mutual", string, number][] = [
  ["ឯកឧត្តម", "សុខ វិបុល", "groom", "vip", 2],
  ["លោកជំទាវ", "ហេង សុធារី", "bride", "vip", 2],
  ["ឯកឧត្តម និងលោកជំទាវ", "កែវ សំណាង", "mutual", "vip", 2],
  ["លោក", "ចាន់ វិសាល", "groom", "family", 4],
  ["លោកស្រី", "ម៉ៅ សុភា", "bride", "family", 3],
  ["លោក/លោកស្រី", "អ៊ុំ សារ៉ុន", "groom", "family", 2],
  ["លោក/លោកស្រី", "លី ហុងឡាយ", "bride", "family", 2],
  ["អ្នកនាង", "សេង ស្រីនិច", "bride", "friends", 1],
  ["កញ្ញា", "ពៅ ចាន់ធីតា", "bride", "friends", 1],
  ["លោក", "ទេព បូរ៉ា", "groom", "friends", 2],
  ["លោក", "Mr. David Miller", "groom", "colleagues", 2],
  ["លោកស្រី", "Mrs. Sarah Chen", "bride", "colleagues", 2],
  ["បណ្ឌិត", "នួន សុវណ្ណារិទ្ធ", "mutual", "vip", 2],
  ["លោក", "ស៊ុន រតនា", "groom", "colleagues", 1],
  ["កញ្ញា", "ឡុង សុគន្ធា", "bride", "friends", 1],
  ["លោក", "ហ៊ុន ពិសិដ្ឋ", "groom", "friends", 2],
  ["លោកស្រី", "គឹម ស្រីពៅ", "bride", "family", 3],
  ["លោក", "Mr. James Lee", "mutual", "colleagues", 1],
  ["អ្នកនាង", "Ms. Anna Nguyen", "bride", "friends", 1],
  ["លោក", "សំ សុផល", "groom", "family", 2],
  ["លោក/លោកស្រី", "ឈឹម វណ្ណា", "mutual", "family", 2],
  ["កញ្ញា", "ម៉ក់ ធីតា", "bride", "colleagues", 1],
  ["លោក", "ប៉ែន សុខហេង", "groom", "colleagues", 2],
  ["លោកជំទាវ", "អ៊ឹង កញ្ញា", "groom", "vip", 2],
  ["លោក", "យឹម សុវណ្ណ", "groom", "friends", 2],
];

async function main() {
  const uploads = path.join(process.cwd(), "storage", "uploads", "demo"); // served by /media/[...key]
  await writeDemoAudio(path.join(uploads, "demo-melody.wav"));

  await db.delete(user).where(eq(user.email, DEMO_EMAIL)); // cascades to the demo wedding & everything under it

  const userId = randomUUID();
  await db.insert(user).values({ id: userId, name: "Sokha & Dara", email: DEMO_EMAIL, emailVerified: true });
  await db.insert(account).values({
    id: randomUUID(), accountId: userId, providerId: "credential", userId, password: await hashPassword(DEMO_PASSWORD),
  });

  const [wedding] = await db.insert(weddings).values({
    ownerId: userId,
    slug: SLUG,
    status: "published",
    primaryLocale: "km",
    weddingDate: WEDDING_DATE,
    themeConfig: THEME_PRESETS["royal-khmer-gold"].theme,
    sectionsConfig: defaultSections(),
    content: demoContent(),
    khqrAccounts: DEMO_KHQR_ACCOUNTS,
    musicUrl: DEMO_MUSIC,
    musicTitle: "ភ្លេងការ (Demo Melody)",
  }).returning();

  const tables = await db.insert(banquetTables).values([
    { weddingId: wedding.id, tableNumber: 1, label: "VIP - ភ្ញៀវកិត្តិយស", zone: "vip" },
    { weddingId: wedding.id, tableNumber: 2, label: "គ្រួសារកូនកំលោះ", zone: "main" },
    { weddingId: wedding.id, tableNumber: 3, label: "គ្រួសារកូនក្រមុំ", zone: "main" },
    { weddingId: wedding.id, tableNumber: 4, label: "Friends & Colleagues", zone: "main" },
  ]).returning();
  const tableFor = (side: string, group: string) =>
    group === "vip" ? tables[0].id : group === "family" ? (side === "bride" ? tables[2].id : tables[1].id) : tables[3].id;

  const guestRows = await db.insert(guests).values(GUESTS.map(([honorific, fullName, side, groupTag, maxPartySize], i) => ({
    weddingId: wedding.id,
    inviteToken: i === 0 ? "k8x9m2" : `demo${String(i).padStart(2, "0")}`,
    honorific, fullName, side, groupTag, maxPartySize,
    tableId: i < 18 ? tableFor(side, groupTag) : null,
    phone: i % 3 === 0 ? `0${12 + i} 345 6${String(i).padStart(2, "0")}` : null,
    openCount: i < 16 ? (i % 4) + 1 : 0,
    openedAt: i < 16 ? new Date(Date.now() - i * 3600_000) : null,
  }))).returning();

  const attendance = ["attending", "attending", "attending", "maybe", "attending", "declined", "attending", "attending", "attending", "declined", "attending", "attending"] as const;
  await db.insert(rsvps).values(attendance.map((a, i) => ({
    weddingId: wedding.id,
    guestId: guestRows[i].id,
    responderName: guestRows[i].fullName,
    attendance: a,
    partySize: a === "declined" ? 0 : guestRows[i].maxPartySize,
    sessionChoice: i % 3 === 0 ? "both" as const : "evening" as const,
    qrPassCode: `PASS-DEMO-${String(i + 1).padStart(2, "0")}`,
  })));

  await db.insert(wishes).values([
    { weddingId: wedding.id, guestId: guestRows[0].id, authorName: "សុខ វិបុល", message: BLESSING_CHIPS[0].km },
    { weddingId: wedding.id, guestId: guestRows[7].id, authorName: "សេង ស្រីនិច", message: "សូមអបអរសាទរបងស្រីដារ៉ា! ស្អាតណាស់ 💛" },
    { weddingId: wedding.id, guestId: guestRows[10].id, authorName: "David Miller", message: BLESSING_CHIPS[1].en },
    { weddingId: wedding.id, authorName: "មិត្តភក្តិ RUPP", message: BLESSING_CHIPS[2].km },
    { weddingId: wedding.id, guestId: guestRows[11].id, authorName: "Sarah Chen", message: "So happy for you both — can't wait to celebrate in Phnom Penh!" },
    { weddingId: wedding.id, authorName: "Anonymous", message: "Spam link http://example.com", approved: false },
  ]);

  await db.insert(giftsLedger).values([
    { weddingId: wedding.id, guestId: guestRows[0].id, giverName: "ឯកឧត្តម សុខ វិបុល", amountUsd: "200.00", method: "cash", recordedBy: "seed" },
    { weddingId: wedding.id, guestId: guestRows[3].id, giverName: "លោក ចាន់ វិសាល", amountUsd: "100.00", method: "aba_khqr", recordedBy: "seed" },
    { weddingId: wedding.id, guestId: guestRows[4].id, giverName: "លោកស្រី ម៉ៅ សុភា", amountKhr: 400000, method: "cash", recordedBy: "seed" },
    { weddingId: wedding.id, guestId: guestRows[7].id, giverName: "អ្នកនាង សេង ស្រីនិច", amountUsd: "50.00", method: "bakong_khqr", recordedBy: "guest" },
    { weddingId: wedding.id, guestId: guestRows[10].id, giverName: "Mr. David Miller", amountUsd: "100.00", method: "wing", recordedBy: "seed" },
    { weddingId: wedding.id, giverName: "Ly family friend", amountUsd: "30.00", amountKhr: 100000, method: "cash", note: "Envelope #12", recordedBy: "seed" },
  ]);

  console.log(`Seeded "${SLUG}" (${guestRows.length} guests, ${tables.length} tables).`);
  console.log(`Host login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`Personalized link: /km/w/${SLUG}?g=k8x9m2`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
