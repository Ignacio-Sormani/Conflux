import { getInstitutions } from "@/lib/actions/institutions";
import InstitutionsContent from "./institutions-content";

export default async function InstitutionsPage() {
  const { data } = await getInstitutions();

  return <InstitutionsContent data={data || []} />;
}
