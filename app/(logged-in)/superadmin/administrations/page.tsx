import { getAdministrations } from "@/lib/data/administrations";
import AdministrationsContent from "./administrations-content";

export default async function AdministrationsPage() {
  const { data } = await getAdministrations();

  return <AdministrationsContent data={data || []} />;
}
