import { getAdministrationById } from "@/lib/data/administrations";
import EditAdministrationForm from "@/components/edit-administration-form";
import { notFound } from "next/navigation";

export default async function EditAdministrationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: administration } = await getAdministrationById(id);

  if (!administration) {
    notFound();
  }

  return <EditAdministrationForm administration={administration} />;
}
