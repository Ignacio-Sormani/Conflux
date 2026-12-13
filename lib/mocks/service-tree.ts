import { buildServiceTree, type ServiceComponent } from "@/lib/pricing/service-component";
import type { Space } from "@/lib/mocks/types";

export function buildMockServiceTree(space: Space) {
  const services = space.services.map((service) => ({ ...service, price: service.priceUsd }));
  return buildServiceTree(services, space.packs);
}

export function pickComponents(tree: Map<string, ServiceComponent>, ids: string[]) {
  return ids.map((id) => tree.get(id)).filter((component) => component !== undefined);
}
