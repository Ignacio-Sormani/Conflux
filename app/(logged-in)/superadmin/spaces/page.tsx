import { z as zod } from "zod";
import { PlatformSpacesView } from "@/components/space-moderation/platform-spaces-view";
import { getPlatformSpaces } from "@/lib/data/spaces";
import { SpaceCategory } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  administration: objectIdSchema.optional().catch(undefined),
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

export default async function SuperadminSpacesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = filtersSchema.parse(await searchParams);
  const platformSpaces = await getPlatformSpaces(filters);

  return <PlatformSpacesView {...platformSpaces} filters={filters} />;
}
