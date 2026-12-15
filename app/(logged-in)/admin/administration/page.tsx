import { notFound } from "next/navigation";
import { MyAdministrationView } from "@/components/administration/my-administration-view";
import { getOwnAdministration } from "@/lib/data/administrations";

export default async function MyAdministrationPage() {
  const administration = await getOwnAdministration();
  if (!administration) notFound();

  return <MyAdministrationView administration={administration} />;
}
