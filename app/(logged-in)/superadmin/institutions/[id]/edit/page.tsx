import { getInstitutionById } from "@/lib/actions/institutions";
import EditInstitutionForm from "@/components/edit-institution-form";
import { notFound } from "next/navigation";

export default async function EditInstitutionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: institution } = await getInstitutionById(id);

  if (!institution) {
    notFound();
  }

  return <EditInstitutionForm institution={institution} />;
}
