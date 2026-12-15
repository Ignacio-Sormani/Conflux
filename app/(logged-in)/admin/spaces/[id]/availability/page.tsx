import { notFound } from "next/navigation";
import { AvailabilityPanel } from "@/components/space-management/availability-panel";
import { panelOrigin } from "@/components/space-management/panel-header";
import { getSlots, getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceAvailabilityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpace(id);
  if (!space) notFound();

  const slots = await getSlots(id);
  if (!slots) notFound();

  const { backHref } = panelOrigin(space.id, await searchParams);
  return <AvailabilityPanel spaceId={space.id} backHref={backHref} spaceName={space.name} slots={slots} />;
}
