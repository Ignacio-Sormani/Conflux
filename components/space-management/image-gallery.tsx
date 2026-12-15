"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { GripVertical, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { DeleteDialog } from "@/components/space-management/delete-dialog";
import { PANEL_PAGE, PanelCard } from "@/components/space-management/panel-card";
import { PanelHeader } from "@/components/space-management/panel-header";
import { Button } from "@/components/ui/button";
import { deleteImage, reorderImages, uploadImage } from "@/lib/actions/spaces";
import type { ImageItem, SpaceImages } from "@/lib/data/spaces";
import { IMAGE_ERROR, IMAGE_TYPES, IMAGES_MAX, IMAGES_MAX_REACHED, isValidImage } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface ImageGalleryProps extends SpaceImages {
  spaceId: string;
  backHref: string;
  spaceName: string;
}

interface ImageToDelete {
  id: string;
  name: string;
}

export function ImageGallery({ spaceId, backHref, spaceName, images: savedImages, maximumReached }: ImageGalleryProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string>();
  const [isUploading, startUploading] = useTransition();
  const [, startReordering] = useTransition();
  const [isDeleting, startDeleting] = useTransition();
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [imageToDelete, setImageToDelete] = useState<ImageToDelete | null>(null);

  const [images, showOrder] = useOptimistic<ImageItem[], ImageItem[]>(savedImages, (_, reordered) => reordered);

  function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!isValidImage(file)) {
      setUploadError(IMAGE_ERROR);
      return;
    }

    setUploadError(undefined);
    const formData = new FormData();
    formData.append("image", file);
    startUploading(async () => {
      const result = await uploadImage(spaceId, formData);
      if (!result.success) setUploadError(result.message);
    });
  }

  //! Let touch screens reorder too: native drag and drop only works with a mouse
  function drop(targetIndex: number) {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const reordered = [...images];
    const [moved] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    setDraggedIndex(null);

    startReordering(async () => {
      showOrder(reordered);
      const result = await reorderImages(
        spaceId,
        reordered.map((image) => image.id)
      );
      if (!result.success) toast.error(result.message);
    });
  }

  function confirmDelete() {
    if (!imageToDelete) return;
    startDeleting(async () => {
      const result = await deleteImage(imageToDelete.id);
      setImageToDelete(null);
      if (!result.success) toast.error(result.message);
    });
  }

  return (
    <div className={PANEL_PAGE}>
      <PanelHeader backHref={backHref} spaceName={spaceName} section="Imágenes" />

      <PanelCard
        icon={ImageIcon}
        title="Imágenes del espacio"
        className="flex-1"
        action={
          maximumReached ? (
            <p className="rounded-full bg-warning-50 px-3 py-1.5 text-sm font-medium text-warning-700 ring-1 ring-warning-200">
              {IMAGES_MAX_REACHED}
            </p>
          ) : (
            <Button
              type="button"
              variant="gradient"
              className="w-full sm:w-auto"
              disabled={isUploading}
              loading={isUploading}
              onClick={() => fileInput.current?.click()}
            >
              {!isUploading && <Plus className="size-4" />}
              Agregar imagen
            </Button>
          )
        }
        footer={
          <>
            <span>Formatos: JPG, PNG</span>
            <span className="tabular-nums">
              <span className="font-semibold text-neutral-900">{images.length}</span> de {IMAGES_MAX} imágenes
            </span>
          </>
        }
      >
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          className="hidden"
          aria-label="Agregar imagen"
          onChange={upload}
        />

        <div className="space-y-4 p-4">
          <div className="flex items-start gap-2 rounded-lg bg-primary-50/60 px-3 py-2.5 text-sm text-neutral-700">
            <GripVertical className="mt-0.5 size-4 shrink-0 text-primary-500" />
            <div>
              <p>Arrastre las imágenes para reordenarlas.</p>
              <p>La primera imagen será la imagen principal.</p>
            </div>
          </div>

          {uploadError && <FieldError message={uploadError} />}

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {images.map((image, index) => (
              <li
                key={image.id}
                draggable
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => drop(index)}
                onDragEnd={() => setDraggedIndex(null)}
                className={cn(
                  "group overflow-hidden rounded-xl bg-white ring-1 ring-neutral-200 transition-all hover:shadow-md hover:ring-primary-300",
                  index === 0 && "ring-2 ring-primary-400",
                  draggedIndex === index && "scale-95 opacity-50"
                )}
              >
                <div className="relative cursor-grab active:cursor-grabbing">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the URL comes from the file storage */}
                  <img
                    src={image.url}
                    alt={`${spaceName}, imagen ${index + 1}`}
                    draggable={false}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-brand-night/80 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                    {index + 1}
                    {index === 0 && <span className="font-medium text-primary-200">· Principal</span>}
                  </span>
                  <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md bg-white/90 text-neutral-500 opacity-0 transition-opacity group-hover:opacity-100">
                    <GripVertical className="size-4" />
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full rounded-none border-t border-neutral-100 text-error-600 hover:bg-error-50 hover:text-error-700"
                  onClick={() => setImageToDelete({ id: image.id, name: `Imagen ${index + 1}` })}
                >
                  <Trash2 className="size-3.5" />
                  Eliminar
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </PanelCard>

      <DeleteDialog
        entity="imagen"
        name={imageToDelete?.name ?? null}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setImageToDelete(null)}
      />
    </div>
  );
}
