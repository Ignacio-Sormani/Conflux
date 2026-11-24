import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { PriceTag } from "@/components/price-tag";
import { RatingBadge } from "@/components/spaces/rating-badge";
import { SpaceImageView } from "@/components/spaces/space-illustration";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { getFromPriceUsd } from "@/lib/space-search";
import type { Space } from "@/lib/mocks/types";

interface SpaceCardProps {
  space: Space;
  href: string;
  date?: string;
}

export function SpaceCard({ space, href, date = "" }: SpaceCardProps) {
  const fromPriceUsd = getFromPriceUsd(space, date);
  const cover = [...space.images].sort((a, b) => a.order - b.order)[0];

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <div className="relative">
        <SpaceImageView
          image={cover}
          alt={space.name}
          className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 shadow-sm backdrop-blur">
          {SPACE_CATEGORY_LABELS[space.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-base font-semibold leading-snug text-neutral-900 group-hover:text-primary-700">
            {space.name}
          </h3>
          <RatingBadge
            average={space.ratingAverage}
            count={space.ratingCount}
            className="shrink-0"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-primary-500" />
            {space.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4 text-primary-500" />
            Hasta {space.capacity} personas
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-neutral-100 pt-3">
          {fromPriceUsd !== null ? (
            <>
              <PriceTag amountUsd={fromPriceUsd} prefix="desde" size="md" />
              <span className="pb-0.5 text-[11px] text-neutral-400">Precio final</span>
            </>
          ) : (
            <span className="text-sm text-neutral-500">Sin fechas disponibles</span>
          )}
        </div>
      </div>
    </Link>
  );
}
