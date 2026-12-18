import { notFound } from "next/navigation";
import { ClientQueryView } from "@/components/support/client-query-view";
import { getClientQueryDetail } from "@/lib/data/support";
import { objectIdSchema } from "@/lib/validations";

export default async function ClientSupportQueryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const query = await getClientQueryDetail(id);
  if (!query) notFound();

  return <ClientQueryView query={query} />;
}
