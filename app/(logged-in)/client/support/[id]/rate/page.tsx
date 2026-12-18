import { notFound, redirect } from "next/navigation";
import { RateAttentionForm } from "@/components/support/rate-attention-form";
import { getClientQueryDetail } from "@/lib/data/support";
import { SupportQueryStatus } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";

export default async function RateSupportQueryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const query = await getClientQueryDetail(id);
  if (!query) notFound();
  // Only a closed query without a rating is rated.
  if (query.status !== SupportQueryStatus.CLOSED || query.score !== undefined) redirect(`/client/support/${id}`);

  return <RateAttentionForm query={query} />;
}
