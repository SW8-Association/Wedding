import { MediaManager } from "@/components/dashboard/MediaManager";
import { requireWedding } from "@/server/access";
import { toInvitationData } from "@/server/queries";

export default async function GalleryPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  return <MediaManager weddingId={wedding.id} initial={toInvitationData(wedding)} />;
}
