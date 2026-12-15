import { notFound } from "next/navigation";
import { AdministrationDetailView } from "@/components/administration/administration-detail-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getAdministration } from "@/lib/data/administrations";
import { objectIdSchema } from "@/lib/validations";

export default async function SuperadminAdministrationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const administration = await getAdministration(id);
  if (!administration) notFound();

  const { saved } = await searchParams;

  return (
    <>
      <ResultToast message={saved === "created" ? "Administración creada" : undefined} />
      <AdministrationDetailView administration={administration} />
    </>
  );
}
