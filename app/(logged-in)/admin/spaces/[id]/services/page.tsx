import { notFound } from "next/navigation";
import { ServicesPanel } from "@/components/space-management/services-panel";
import { getPacks, getServices, getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceServicesPage({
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

  const { tab } = await searchParams;
  if (tab === "packs") {
    const packs = await getPacks(id);
    if (!packs) notFound();
    return <ServicesPanel spaceId={space.id} spaceName={space.name} tab="packs" packs={packs} />;
  }

  const services = await getServices(id);
  if (!services) notFound();
  return <ServicesPanel spaceId={space.id} spaceName={space.name} tab="services" services={services} />;
}
