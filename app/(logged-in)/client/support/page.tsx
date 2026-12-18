import { z as zod } from "zod";
import { ClientQueriesView } from "@/components/support/client-queries-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { filterClientQueries, getClientQueries } from "@/lib/data/support";
import { SupportQueryStatus } from "@/lib/enums";

const SAVED_MESSAGES: Record<string, string> = {
  rated: "Calificación registrada",
};

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  status: zod.enum(SupportQueryStatus).optional().catch(undefined),
});

export default async function ClientSupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { status } = filtersSchema.parse(params);
  const queries = status ? await filterClientQueries(status) : await getClientQueries();

  return (
    <>
      <ResultToast message={typeof params.saved === "string" ? SAVED_MESSAGES[params.saved] : undefined} />
      <ClientQueriesView queries={queries} status={status} />
    </>
  );
}
