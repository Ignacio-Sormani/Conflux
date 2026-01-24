import { getInstitutionById } from "@/lib/actions/institutions";
import EditInstitutionForm from "@/components/edit-institution-form";
import { notFound } from "next/navigation";

export default async function EditInstitutionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: institution, error } = await getInstitutionById(id);

  if (!institution || error) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <EditInstitutionForm institution={institution} />
    </div>
  );
}
