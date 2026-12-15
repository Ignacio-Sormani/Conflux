import { PlatformAdministrationsView } from "@/components/administration/platform-administrations-view";
import { getAdministrations } from "@/lib/data/administrations";

export default async function SuperadminAdministrationsPage() {
  const administrations = await getAdministrations();
  return <PlatformAdministrationsView administrations={administrations} />;
}
