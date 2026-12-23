import { CustomizerStudio } from "@/components/dashboard/CustomizerStudio";
import { requireWedding } from "@/server/access";
import { getApprovedWishes, toInvitationData } from "@/server/queries";

export default async function CustomizePage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = await params;
  const { wedding } = await requireWedding(weddingId);
  return <CustomizerStudio weddingId={wedding.id} initial={toInvitationData(wedding)} wishes={await getApprovedWishes(wedding.id, 10)} />;
}
