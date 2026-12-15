import { notFound } from "next/navigation";
import { ImageGallery } from "@/components/space-management/image-gallery";
import { getImages, getSpace } from "@/lib/data/spaces";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceImagesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const space = await getSpace(id);
  if (!space) notFound();

  const gallery = await getImages(id);
  if (!gallery) notFound();

  return <ImageGallery spaceId={space.id} spaceName={space.name} {...gallery} />;
}
