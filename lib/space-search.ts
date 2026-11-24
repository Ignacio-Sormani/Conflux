import { getFinalPriceUsd } from "@/lib/booking-pricing";
import { usdToArs } from "@/lib/currency";
import { SlotStatus, SpaceCategory } from "@/lib/enums";
import type { AvailabilitySlot, Space } from "@/lib/mocks/types";

// Prices are entered in pesos, the currency the client sees.
export interface SpaceSearchFilters {
  city: string;
  category: SpaceCategory | "";
  guests: number | null;
  date: string;
  priceRange: string;
}

export const SEARCH_CATEGORIES: SpaceCategory[] = [
  SpaceCategory.SOCIAL,
  SpaceCategory.CORPORATE,
  SpaceCategory.RECREATIONAL,
  SpaceCategory.CONFERENCE,
];

export interface PriceRangeOption {
  value: string;
  label: string;
  minArs: number;
  maxArs: number;
}

export const PRICE_RANGES: PriceRangeOption[] = [
  { value: "0-500000", label: "Hasta $ 500.000", minArs: 0, maxArs: 500_000 },
  { value: "500000-1500000", label: "$ 500.000 a $ 1.500.000", minArs: 500_000, maxArs: 1_500_000 },
  { value: "1500000-2500000", label: "$ 1.500.000 a $ 2.500.000", minArs: 1_500_000, maxArs: 2_500_000 },
  { value: "2500000-", label: "Más de $ 2.500.000", minArs: 2_500_000, maxArs: Number.POSITIVE_INFINITY },
];

export const EMPTY_FILTERS: SpaceSearchFilters = {
  city: "",
  category: "",
  guests: null,
  date: "",
  priceRange: "",
};

function slotDate(slot: AvailabilitySlot): string {
  // Slot dates are stored with the local offset, so the first 10 chars are the local day.
  return slot.startsAt.slice(0, 10);
}

export function getMatchingSlots(space: Space, date: string): AvailabilitySlot[] {
  return space.availability.filter(
    (slot) =>
      slot.status === SlotStatus.AVAILABLE && (!date || slotDate(slot) === date)
  );
}

export function getFromPriceUsd(space: Space, date = ""): number | null {
  const slots = getMatchingSlots(space, date);
  if (slots.length === 0) return null;
  return Math.min(...slots.map((slot) => getFinalPriceUsd(slot.basePriceUsd)));
}

export function filterSpaces(spaces: Space[], filters: SpaceSearchFilters): Space[] {
  const range = PRICE_RANGES.find((r) => r.value === filters.priceRange);

  return spaces.filter((space) => {
    if (!space.active) return false;
    if (filters.city && space.city !== filters.city) return false;
    if (filters.category && space.category !== filters.category) return false;
    if (filters.guests && space.capacity < filters.guests) return false;

    const slots = getMatchingSlots(space, filters.date);
    if (slots.length === 0) return false;

    if (range) {
      return slots.some((slot) => {
        // The range applies to the price the client sees: the final one.
        const ars = usdToArs(getFinalPriceUsd(slot.basePriceUsd));
        return ars >= range.minArs && ars < range.maxArs;
      });
    }
    return true;
  });
}

export type SpaceSort = "recommended" | "price" | "rating";

export function sortSpaces(spaces: Space[], sort: SpaceSort, date = ""): Space[] {
  const sorted = [...spaces];
  if (sort === "price") {
    sorted.sort(
      (a, b) =>
        (getFromPriceUsd(a, date) ?? Infinity) - (getFromPriceUsd(b, date) ?? Infinity)
    );
  } else if (sort === "rating") {
    sorted.sort((a, b) => b.ratingAverage - a.ratingAverage);
  } else {
    sorted.sort(
      (a, b) =>
        b.ratingAverage * Math.log10(b.ratingCount + 1) -
        a.ratingAverage * Math.log10(a.ratingCount + 1)
    );
  }
  return sorted;
}

export function filtersToSearchParams(filters: SpaceSearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.city) params.set("city", filters.city);
  if (filters.category) params.set("category", filters.category);
  if (filters.guests) params.set("guests", String(filters.guests));
  if (filters.date) params.set("date", filters.date);
  if (filters.priceRange) params.set("price", filters.priceRange);
  return params;
}

export function filtersFromSearchParams(
  params: Record<string, string | string[] | undefined>
): SpaceSearchFilters {
  const read = (key: string): string => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const guests = Number.parseInt(read("guests"), 10);
  const priceRange = read("price");
  const category = SEARCH_CATEGORIES.find((c) => c === read("category")) ?? "";

  return {
    city: read("city"),
    category,
    guests: Number.isFinite(guests) && guests > 0 ? guests : null,
    date: /^\d{4}-\d{2}-\d{2}$/.test(read("date")) ? read("date") : "",
    priceRange: PRICE_RANGES.some((r) => r.value === priceRange) ? priceRange : "",
  };
}
