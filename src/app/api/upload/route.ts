import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import sharp from "sharp";
import { getSession } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

const AUDIO: Record<string, string> = { "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg" };
const MAX_IMAGE = 15 * 1024 * 1024;
const MAX_AUDIO = 15 * 1024 * 1024;

/** Authenticated upload: photos are re-encoded to WebP (≤1920px, EXIF stripped); audio is stored as-is. */
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });

  const prefix = `${session.user.id}/${new Date().toISOString().slice(0, 7)}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (file.type.startsWith("image/")) {
    if (bytes.length > MAX_IMAGE) return NextResponse.json({ error: "Image too large (max 15MB)" }, { status: 413 });
    try {
      const webp = await sharp(bytes, { limitInputPixels: 50_000_000 })
        .rotate() // honour EXIF orientation before metadata is dropped
        .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      return NextResponse.json({ url: await getStorage().put(`${prefix}/${nanoid(12)}.webp`, webp, "image/webp") });
    } catch {
      return NextResponse.json({ error: "Unsupported image" }, { status: 415 });
    }
  }
  const ext = AUDIO[file.type];
  if (ext) {
    if (bytes.length > MAX_AUDIO) return NextResponse.json({ error: "Audio too large (max 15MB)" }, { status: 413 });
    return NextResponse.json({ url: await getStorage().put(`${prefix}/${nanoid(12)}.${ext}`, bytes, file.type) });
  }
  return NextResponse.json({ error: "Only images or MP3/M4A/WAV/OGG audio" }, { status: 415 });
}
