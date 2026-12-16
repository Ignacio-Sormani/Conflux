"use client";

import * as React from "react";
import { SearchX } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { PublicFooter } from "@/components/public/public-footer";
import {
  PublicHeader,
  type PublicAccount,
  type PublicNavLinks,
} from "@/components/public/public-header";
import { SpaceCard, type FavoriteAccess } from "@/components/spaces/space-card";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { SpaceSearchPanel } from "@/components/spaces/space-search-panel";
import type { PublicSpaceCard } from "@/lib/data/spaces";
import {
  EMPTY_FILTERS,
  PRICE_RANGES,
  filterSpaces,
  sortSpaces,
  type SpaceSearchFilters,
  type SpaceSort,
} from "@/lib/space-search";

interface ExploreViewProps {
  spaces: PublicSpaceCard[];
  cities: string[];
  initialFilters: SpaceSearchFilters;
  minDate: string;
  detailHrefBase: string;
  links: PublicNavLinks;
  account?: PublicAccount | null;
  favorite?: FavoriteAccess | null;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function describeFilters(filters: SpaceSearchFilters): string[] {
  const parts: string[] = [];
  if (filters.city) parts.push(filters.city);
  if (filters.category) parts.push(SPACE_CATEGORY_LABELS[filters.category]);
  if (filters.guests) parts.push(`${filters.guests} invitados`);
  if (filters.date) parts.push(dateFormatter.format(new Date(`${filters.date}T12:00:00Z`)));
  const range = PRICE_RANGES.find((r) => r.value === filters.priceRange);
  if (range) parts.push(range.label);
  return parts;
}

export function ExploreView({
  spaces,
  cities,
  initialFilters,
  minDate,
  detailHrefBase,
  links,
  account,
  favorite = null,
}: ExploreViewProps) {
  const [filters, setFilters] = React.useState(initialFilters);
  const [sort, setSort] = React.useState<SpaceSort>("recommended");

  const results = React.useMemo(
    () => sortSpaces(filterSpaces(spaces, filters), sort, filters.date),
    [spaces, filters, sort]
  );
  const filterSummary = describeFilters(filters).join(" · ");

  const relaxOptions: { label: string; next: SpaceSearchFilters }[] = [
    filters.date && { label: "Quitar la fecha", next: { ...filters, date: "" } },
    filters.guests && { label: "Quitar la cantidad de invitados", next: { ...filters, guests: null } },
    filters.priceRange && { label: "Cualquier precio", next: { ...filters, priceRange: "" } },
    filters.category && { label: "Todas las categorías", next: { ...filters, category: "" } },
    filters.city && { label: "Todas las ubicaciones", next: { ...filters, city: "" } },
  ].filter((option): option is { label: string; next: SpaceSearchFilters } => Boolean(option));

  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-brand pb-24">
        <div className="brand-glow absolute -top-24 left-1/2 size-[32rem] -translate-x-1/2" />
        <PublicHeader links={links} account={account} active="explore" />
        <div className="relative mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-400">
            Explorar
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-white sm:text-4xl">
            Espacios para tu evento
          </h1>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
        <SpaceSearchPanel
          cities={cities}
          initialFilters={filters}
          onSearch={setFilters}
          minDate={minDate}
        />
      </div>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        {results.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-heading text-lg font-semibold text-neutral-900">
                {results.length === 1
                  ? "1 espacio disponible"
                  : `${results.length} espacios disponibles`}
              </p>
              {filterSummary && (
                <p className="mt-0.5 text-sm text-neutral-500">{filterSummary}</p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              Ordenar por
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SpaceSort)}
                className="h-10 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="recommended">Recomendados</option>
                <option value="price">Menor precio</option>
                <option value="rating">Mejor calificación</option>
              </select>
            </label>
          </div>
        )}

        {results.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((space) => (
              <li key={space.id} className="flex">
                <SpaceCard
                  space={space}
                  date={filters.date}
                  href={`${detailHrefBase}/${space.id}${filters.date ? `?date=${filters.date}` : ""}`}
                  favorite={favorite}
                />
              </li>
            ))}
          </ul>
        ) : (
          <ListEmptyState
            icon={SearchX}
            title="No encontramos espacios con esos filtros"
            description={
              filterSummary
                ? `${filterSummary}. Probá ampliar la búsqueda.`
                : "Probá ampliar la búsqueda."
            }
            onClearFilters={() => setFilters(EMPTY_FILTERS)}
            className="border-primary-200 bg-gradient-to-br from-primary-50 via-white to-secondary-50 px-4 py-14"
          >
            {relaxOptions.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {relaxOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setFilters(option.next)}
                    className="min-h-10 rounded-full border border-primary-200 bg-white px-4 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-50"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </ListEmptyState>
        )}
      </main>

      <PublicFooter links={links} />
    </div>
  );
}
