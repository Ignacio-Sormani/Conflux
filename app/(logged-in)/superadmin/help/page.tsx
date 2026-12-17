import { z as zod } from "zod";
import { HelpArticlesView } from "@/components/help-center/help-articles-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getHelpArticles } from "@/lib/data/help-articles";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Artículo creado",
  modified: "Cambios guardados",
};

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  isPublished: zod
    .enum(["true", "false"])
    .transform((isPublished) => isPublished === "true")
    .optional()
    .catch(undefined),
  title: zod
    .string()
    .trim()
    .max(100)
    .transform((title) => title || undefined)
    .optional()
    .catch(undefined),
});

export default async function SuperadminHelpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = filtersSchema.parse(params);
  const helpArticles = await getHelpArticles(filters);

  return (
    <>
      <ResultToast message={typeof params.saved === "string" ? SAVED_MESSAGES[params.saved] : undefined} />
      <HelpArticlesView {...helpArticles} filters={filters} />
    </>
  );
}
