"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addFavorite, removeFavorite } from "@/lib/actions/favorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  spaceId: string;
  spaceName: string;
  isFavorite: boolean;
  // A visitor without a session goes to the login; another role does not see it.
  loginHref?: string;
  // "icon": the heart over a card; "full": the button of the detail.
  variant?: "icon" | "full";
  className?: string;
}

export function FavoriteButton({
  spaceId,
  spaceName,
  isFavorite: savedFavorite,
  loginHref,
  variant = "icon",
  className,
}: FavoriteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [isFavorite, showFavorite] = useOptimistic(savedFavorite);
  const label = isFavorite ? "Quitar de favoritos" : "Agregar a favoritos";

  function toggle() {
    startTransition(async () => {
      showFavorite(!isFavorite);
      const result = isFavorite ? await removeFavorite(spaceId) : await addFavorite(spaceId);
      if (!result.success) toast.error(result.message);
    });
  }

  const heart = <Heart className={cn("size-4", isFavorite && "fill-current")} />;

  if (variant === "full") {
    return loginHref ? (
      <Button asChild variant="outline" className={cn("w-full", className)}>
        <Link href={loginHref}>
          {heart}
          Agregar a favoritos
        </Link>
      </Button>
    ) : (
      <Button
        type="button"
        variant="outline"
        className={cn("w-full", isFavorite && "border-secondary-500 text-secondary-700 hover:bg-secondary-50", className)}
        disabled={isPending}
        onClick={toggle}
      >
        {heart}
        {label}
      </Button>
    );
  }

  const iconClass = cn(
    "flex size-12 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors md:size-9",
    isFavorite ? "text-secondary-600" : "text-neutral-600 hover:text-secondary-600",
    className
  );

  return loginHref ? (
    <Link href={loginHref} aria-label={`Agregar ${spaceName} a favoritos`} className={iconClass}>
      {heart}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={`${label}: ${spaceName}`}
      aria-pressed={isFavorite}
      disabled={isPending}
      onClick={toggle}
      className={iconClass}
    >
      {heart}
    </button>
  );
}
