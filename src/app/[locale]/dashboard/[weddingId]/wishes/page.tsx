import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { wishes } from "@/db/schema";
import { WishesModeration } from "@/components/dashboard/WishesModeration";
import { requireWedding } from "@/server/access";

export default async function WishesPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  const rows = await db.select().from(wishes).where(eq(wishes.weddingId, wedding.id)).orderBy(desc(wishes.createdAt));
  return (
    <WishesModeration
      weddingId={wedding.id}
      slug={wedding.slug}
      autoApprove={wedding.autoApproveWishes}
      wishes={rows.map((w) => ({ id: w.id, authorName: w.authorName, message: w.message, approved: w.approved, createdAt: w.createdAt.toISOString() }))}
    />
  );
}
