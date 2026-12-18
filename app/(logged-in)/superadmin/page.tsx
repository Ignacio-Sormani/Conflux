import { notFound } from "next/navigation";
import { SuperadminHomeView } from "@/components/dashboard/superadmin-home-view";
import { getPlatformMetrics } from "@/lib/data/dashboards";

export default async function SuperadminPage() {
  const metrics = await getPlatformMetrics();
  if (!metrics) notFound();

  return <SuperadminHomeView metrics={metrics} />;
}
