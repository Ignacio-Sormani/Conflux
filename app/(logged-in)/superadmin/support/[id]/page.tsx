import { notFound } from "next/navigation";
import { SupportQueryDetail } from "@/components/support/support-query-detail";
import { getSupportQueryDetail } from "@/lib/data/support";
import { objectIdSchema } from "@/lib/validations";

export default async function SuperadminSupportQueryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const query = await getSupportQueryDetail(id);
  if (!query) notFound();

  return <SupportQueryDetail query={query} />;
}
