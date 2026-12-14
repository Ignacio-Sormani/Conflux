import { notFound } from "next/navigation";
import { SpaceForm } from "@/components/space-management/space-form";
import { getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function EditSpacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpace(id);
  if (!space) notFound();

  const { created } = await searchParams;

  return <SpaceForm space={space} created={created === "1"} />;
}
