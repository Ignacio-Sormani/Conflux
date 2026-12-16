import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { FinalPriceTag } from "@/components/price-tag";
import type { PublicAccount } from "@/components/public/public-header";
import { FavoriteButton } from "@/components/spaces/favorite-button";
import { RatingBadge } from "@/components/spaces/rating-badge";
import { SpaceImageView } from "@/components/spaces/space-illustration";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import type { PublicSpaceCard } from "@/lib/data/spaces";
import { UserRole } from "@/lib/enums";
import { getFromPrice } from "@/lib/space-search";

export interface FavoriteAccess {
  // Set for a visitor: the heart leads to the login.
  loginHref?: string;
}

// A client saves favorites; a visitor is sent to the login and comes back to
// the same page; another role does not see the option.
export function favoriteAccess(account: PublicAccount | null | undefined, returnTo: string): FavoriteAccess | null {
  if (!account) return { loginHref: `/login?callbackUrl=${encodeURIComponent(returnTo)}` };
  return account.role === UserRole.CLIENT ? {} : null;
}

interface SpaceCardProps {
  space: PublicSpaceCard;
  href: string;
  date?: string;
  // Clients and visitors see the heart; other roles do not.
  favorite?: FavoriteAccess | null;
}

export function SpaceCard({ space, href, date = "", favorite = null }: SpaceCardProps) {
  const fromPrice = getFromPrice(space, date);

  return (
    <div className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10">
      <Link
        href={href}
        className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        <div className="relative">
          <SpaceImageView
            image={space.cover}
            alt={space.name}
            className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 shadow-sm backdrop-blur">
            {SPACE_CATEGORY_LABELS[space.category]}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-heading text-base leading-snug font-semibold text-neutral-900 group-hover:text-primary-700">
              {space.name}
            </h3>
            <RatingBadge average={space.ratingAverage} count={space.ratingCount} className="shrink-0" />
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
            {fromPrice !== null ? (
              <>
                <FinalPriceTag amount={fromPrice} prefix="desde" size="md" />
                <span className="pb-0.5 text-[11px] text-neutral-400">Precio final</span>
              </>
            ) : (
              <span className="text-sm text-neutral-500">Sin fechas disponibles</span>
            )}
          </div>
        </div>
      </Link>

      {favorite && (
        <FavoriteButton
          spaceId={space.id}
          spaceName={space.name}
          isFavorite={space.isFavorite}
          loginHref={favorite.loginHref}
          className="absolute top-2.5 right-2.5"
        />
      )}
    </div>
  );
}
