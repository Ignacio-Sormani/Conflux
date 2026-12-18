import { notFound } from "next/navigation";
import { AdminHomeView } from "@/components/dashboard/admin-home-view";
import { getAdministrationHome } from "@/lib/data/dashboards";

export default async function AdminPage() {
  const home = await getAdministrationHome();
  if (!home) notFound();

  return <AdminHomeView home={home} />;
}
