import { notFound } from "next/navigation";
import { panelOrigin } from "@/components/space-management/panel-header";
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

  const query = await searchParams;
  const { backHref, query: originQuery } = panelOrigin(space.id, query);
  const panel = { spaceId: space.id, spaceName: space.name, backHref, originQuery };

  if (query.tab === "packs") {
    const packs = await getPacks(id);
    if (!packs) notFound();
    return <ServicesPanel {...panel} tab="packs" packs={packs} />;
  }

  const services = await getServices(id);
  if (!services) notFound();
  return <ServicesPanel {...panel} tab="services" services={services} />;
}
