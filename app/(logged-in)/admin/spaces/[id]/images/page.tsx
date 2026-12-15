import { notFound } from "next/navigation";
import { ImageGallery } from "@/components/space-management/image-gallery";
import { panelOrigin } from "@/components/space-management/panel-header";
import { getImages, getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceImagesPage({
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

  const gallery = await getImages(id);
  if (!gallery) notFound();

  const { backHref } = panelOrigin(space.id, await searchParams);
  return <ImageGallery spaceId={space.id} backHref={backHref} spaceName={space.name} {...gallery} />;
}
