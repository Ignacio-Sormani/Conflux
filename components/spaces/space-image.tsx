import { ImageOff } from "lucide-react";
import type { PublicImage } from "@/lib/data/spaces";
import { cn } from "@/lib/utils";

interface SpaceImageViewProps {
  image: Pick<PublicImage, "url"> | undefined;
  alt: string;
  fit?: "cover" | "contain";
  className?: string;
}

// A space photo, or the same frame with a notice when the space has none.
export function SpaceImageView({ image, alt, fit = "cover", className }: SpaceImageViewProps) {
  if (!image) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-400", className)}>
        <ImageOff className="size-8" />
        <span className="text-xs font-medium">Sin fotos</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- real uploads come from arbitrary hosts
    <img
      src={image.url}
      alt={alt}
      className={cn(fit === "contain" ? "object-contain" : "object-cover", className)}
    />
  );
}
