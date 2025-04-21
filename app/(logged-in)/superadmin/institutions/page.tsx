import { getInstitutions } from "@/lib/actions/institutions";
import InstitutionsTable from "@/components/institutions-table";

export default async function InstitutionsPage() {
  const { data } = await getInstitutions();

  //! Handle error and loading
  return <InstitutionsTable data={data} />;
}
