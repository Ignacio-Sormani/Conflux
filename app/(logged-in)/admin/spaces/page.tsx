import { z as zod } from "zod";
import { SpacesView } from "@/components/space-management/spaces-view";
import { filterSpaces, getAdministrationSpaces } from "@/lib/data/spaces";
import { SpaceCategory } from "@/lib/enums";

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  category: zod.enum(SpaceCategory).optional().catch(undefined),
  isActive: zod
    .enum(["true", "false"])
    .transform((isActive) => isActive === "true")
    .optional()
    .catch(undefined),
  name: zod
    .string()
    .trim()
    .max(100)
    .transform((name) => name || undefined)
    .optional()
    .catch(undefined),
});

export default async function AdminSpacesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = filtersSchema.parse(await searchParams);
  const hasFilters = filters.category !== undefined || filters.isActive !== undefined || filters.name !== undefined;

  const spaces = hasFilters ? await filterSpaces(filters) : await getAdministrationSpaces();

  return <SpacesView spaces={spaces} filters={filters} />;
}
