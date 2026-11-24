"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Search, Tag, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import type { SpaceCategory } from "@/lib/enums";
import {
  PRICE_RANGES,
  SEARCH_CATEGORIES,
  filtersToSearchParams,
  type SpaceSearchFilters,
} from "@/lib/space-search";
import { cn } from "@/lib/utils";

interface SpaceSearchPanelProps {
  cities: string[];
  initialFilters: SpaceSearchFilters;
  resultsHref?: string;
  onSearch?: (filters: SpaceSearchFilters) => void;
  minDate: string;
  className?: string;
}

const FIELD =
  "h-12 w-full rounded-lg border border-neutral-200 bg-white pl-10 pr-3 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20";

function Field({
  id,
  label,
  icon: Icon,
  children,
}: {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-neutral-600">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary-500" />
        {children}
      </div>
    </div>
  );
}

export function SpaceSearchPanel({
  cities,
  initialFilters,
  resultsHref,
  onSearch,
  minDate,
  className,
}: SpaceSearchPanelProps) {
  const router = useRouter();
  const [filters, setFilters] = React.useState(initialFilters);
  const [syncedFilters, setSyncedFilters] = React.useState(initialFilters);
  const fieldId = React.useId();

  if (syncedFilters !== initialFilters) {
    setSyncedFilters(initialFilters);
    setFilters(initialFilters);
  }

  function update<K extends keyof SpaceSearchFilters>(key: K, value: SpaceSearchFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onSearch) onSearch(filters);
    if (resultsHref) {
      const query = filtersToSearchParams(filters).toString();
      router.push(query ? `${resultsHref}?${query}` : resultsHref);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Buscar espacios"
      className={cn(
        "grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-2xl shadow-brand-night/20 ring-1 ring-neutral-200/60 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.1fr_1fr_0.9fr_1fr_1.2fr_auto] lg:items-end",
        className
      )}
    >
      <Field id={`${fieldId}-city`} label="Ubicación" icon={MapPin}>
        <select
          id={`${fieldId}-city`}
          value={filters.city}
          onChange={(e) => update("city", e.target.value)}
          className={cn(FIELD, "appearance-none")}
        >
          <option value="">Rosario y alrededores</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </Field>

      <Field id={`${fieldId}-category`} label="Categoría" icon={Tag}>
        <select
          id={`${fieldId}-category`}
          value={filters.category}
          onChange={(e) => update("category", e.target.value as SpaceCategory | "")}
          className={cn(FIELD, "appearance-none")}
        >
          <option value="">Todas las categorías</option>
          {SEARCH_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {SPACE_CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </Field>

      <Field id={`${fieldId}-guests`} label="Invitados" icon={Users}>
        <input
          id={`${fieldId}-guests`}
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="¿Cuántos?"
          value={filters.guests ?? ""}
          onChange={(e) => {
            const value = Number.parseInt(e.target.value, 10);
            update("guests", Number.isFinite(value) && value > 0 ? value : null);
          }}
          className={FIELD}
        />
      </Field>

      <Field id={`${fieldId}-date`} label="Fecha" icon={CalendarDays}>
        <input
          id={`${fieldId}-date`}
          type="date"
          min={minDate}
          value={filters.date}
          onChange={(e) => update("date", e.target.value)}
          className={FIELD}
        />
      </Field>

      <Field id={`${fieldId}-price`} label="Precio final" icon={Wallet}>
        <select
          id={`${fieldId}-price`}
          value={filters.priceRange}
          onChange={(e) => update("priceRange", e.target.value)}
          className={cn(FIELD, "appearance-none")}
        >
          <option value="">Cualquier precio</option>
          {PRICE_RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
      </Field>

      <Button type="submit" variant="gradient" size="lg" className="h-12 w-full sm:col-span-2 lg:col-span-1 lg:w-auto">
        <Search className="size-4" />
        Buscar
      </Button>
    </form>
  );
}
