import { notFound } from "next/navigation";
import { AvailabilityPanel } from "@/components/space-management/availability-panel";
import { getSlots, getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceAvailabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpace(id);
  if (!space) notFound();

  const slots = await getSlots(id);
  if (!slots) notFound();

  return <AvailabilityPanel spaceId={space.id} spaceName={space.name} slots={slots} />;
}
