import { z as zod } from "zod";
import { SupportQueriesView } from "@/components/support/support-queries-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getSupportQueries } from "@/lib/data/support";
import { SupportQueryStatus } from "@/lib/enums";

const SAVED_MESSAGES: Record<string, string> = {
  resolved: "Resolución registrada",
};

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  status: zod.enum(SupportQueryStatus).optional().catch(undefined),
});

export default async function SuperadminSupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = filtersSchema.parse(params);
  const queries = await getSupportQueries(filters);

  return (
    <>
      <ResultToast message={typeof params.saved === "string" ? SAVED_MESSAGES[params.saved] : undefined} />
      <SupportQueriesView queries={queries} filters={filters} />
    </>
  );
}
