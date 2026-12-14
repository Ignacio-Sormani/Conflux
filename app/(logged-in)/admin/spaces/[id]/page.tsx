import { notFound } from "next/navigation";
import { SpaceDetail } from "@/components/space-management/space-detail";
import { getSpaceDetail } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function AdminSpaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpaceDetail(id);
  if (!space) notFound();

  return <SpaceDetail space={space} />;
}
