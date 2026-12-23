import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { and, eq, isNull } from "drizzle-orm";
import { signReceipt, verifyReceipt } from "@/server/rsvp-receipt";
import { hasReceptionPass } from "@/lib/rsvp-pass";
import { db } from "@/db";
import { rsvps } from "@/db/schema";
import { rsvpSchema } from "@/lib/validators/operations";
import { guestByToken, jsonError, publicPost } from "@/server/public-api";

// No look-alike characters: ushers may need to type a pass code by hand.
const passCode = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 8);

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await publicPost(req, slug, rsvpSchema, { name: "rsvp", max: 10, windowMs: 60_000 });
  if ("error" in r) return r.error;
  const { wedding, body } = r;

  const guest = await guestByToken(wedding.id, body.token);
  if (body.token && !guest) return jsonError("Unknown invitation link", 404);
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!guest && !secret) return jsonError("Public replies are unavailable", 503);
  const editId = !guest && body.editReceipt && secret ? verifyReceipt(wedding.id, body.editReceipt, secret) : null;
  if (body.editReceipt && !editId) return jsonError("Invalid edit receipt", 403);
  const partySize = body.attendance === "declined" ? 0 : Math.max(1, Math.min(body.partySize, guest?.maxPartySize ?? 10));
  const values = {
    responderName: body.responderName,
    attendance: body.attendance,
    partySize,
    sessionChoice: body.sessionChoice,
    dietaryNote: body.dietaryNote || null,
    submittedAt: new Date(),
  };

  const [row] = guest
    ? await db
        .insert(rsvps)
        .values({ ...values, weddingId: wedding.id, guestId: guest.id, qrPassCode: `P-${passCode()}` })
        // one RSVP per invited guest: updates keep the original pass code
        .onConflictDoUpdate({ target: rsvps.guestId, set: values })
        .returning()
    : editId
      ? await db.update(rsvps).set(values).where(and(
          eq(rsvps.weddingId, wedding.id), eq(rsvps.id, editId), isNull(rsvps.guestId)
        )).returning()
      : await db.insert(rsvps).values({ ...values, weddingId: wedding.id, qrPassCode: `P-${passCode()}` }).returning();

  if (!row) return jsonError("Reply no longer available", 404);
  return NextResponse.json({
    editReceipt: !guest && secret ? signReceipt(wedding.id, row.id, secret) : undefined,
    rsvp: { attendance: row.attendance, partySize: row.partySize, sessionChoice: row.sessionChoice, dietaryNote: row.dietaryNote, qrPassCode: hasReceptionPass(row) ? row.qrPassCode : null },
  });
}
