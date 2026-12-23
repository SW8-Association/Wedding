import { ContentEditor } from "@/components/dashboard/ContentEditor";
import { requireWedding } from "@/server/access";
import { toInvitationData } from "@/server/queries";

export default async function ContentPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  return <ContentEditor weddingId={wedding.id} initial={toInvitationData(wedding, true)} />;
}
