import { notFound } from "next/navigation";
import { SpaceDetail } from "@/components/space-management/space-detail";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getSpaceDetail } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

// The space form ends here after saving: it confirms the creation or the changes.
const SAVED_MESSAGES: Record<string, string> = {
  created: "Espacio creado",
  modified: "Cambios guardados",
};

export default async function AdminSpaceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpaceDetail(id);
  if (!space) notFound();

  const { saved } = await searchParams;

  return (
    <>
      <ResultToast message={typeof saved === "string" ? SAVED_MESSAGES[saved] : undefined} />
      <SpaceDetail space={space} />
    </>
  );
}
