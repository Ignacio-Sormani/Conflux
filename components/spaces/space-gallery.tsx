"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SpaceImageView } from "@/components/spaces/space-illustration";
import type { ImageAsset } from "@/lib/mocks/types";
import { cn } from "@/lib/utils";

interface SpaceGalleryProps {
  images: ImageAsset[];
  spaceName: string;
}

// The main image is shown whole ("contain") inside a wide frame, so nothing is
// cropped. With no images it keeps the same frame, so the incomplete listing
// shows the gap.
export function SpaceGallery({ images, spaceName }: SpaceGalleryProps) {
  const sorted = React.useMemo(
    () => [...images].sort((a, b) => a.order - b.order),
    [images]
  );
  const [index, setIndex] = React.useState(0);
  const total = sorted.length;

  function go(step: number) {
    setIndex((current) => (current + step + total) % total);
  }

  if (total === 0) {
    return (
      <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-xl shadow-brand-night/10 ring-1 ring-neutral-200/70">
        <SpaceImageView
          image={undefined}
          alt={spaceName}
          className="aspect-[16/9] w-full rounded-xl"
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white p-2 shadow-xl shadow-brand-night/10 ring-1 ring-neutral-200/70">
      <div className="relative overflow-hidden rounded-xl">
        <SpaceImageView
          image={sorted[index]}
          alt={`${spaceName}, imagen ${index + 1} de ${total}`}
          fit="contain"
          className="aspect-[16/9] w-full"
        />
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Imagen anterior"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow-md backdrop-blur transition hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Imagen siguiente"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow-md backdrop-blur transition hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
        <span className="absolute bottom-3 left-3 rounded-md bg-brand-night/70 px-2 py-1 text-xs font-medium text-white backdrop-blur">
          Imagen {index + 1} de {total}
        </span>
      </div>

      {total > 1 && (
        <div className="mt-2 hidden grid-cols-6 gap-2 sm:grid">
          {sorted.map((image, i) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "overflow-hidden rounded-lg ring-2 transition",
                i === index ? "ring-primary-500" : "ring-transparent opacity-70 hover:opacity-100"
              )}
            >
              <SpaceImageView image={image} alt="" className="aspect-[4/3] w-full" />
            </button>
          ))}
        </div>
      )}

      {total > 1 && (
        <div className="mt-2 flex justify-center gap-1.5 sm:hidden" aria-hidden="true">
          {sorted.map((image, i) => (
            <span
              key={image.id}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === index ? "w-5 bg-primary-500" : "w-1.5 bg-neutral-300"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
