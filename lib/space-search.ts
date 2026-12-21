import type { PublicSpaceCard } from "@/lib/data/spaces";
import { argentinaDayKey } from "@/lib/date-format";
import { SpaceCategory } from "@/lib/enums";

// Prices are entered in pesos, the currency the client sees.
export interface SpaceSearchFilters {
  city: string;
  category: SpaceCategory | "";
  guests: number | null;
  date: string;
  priceRange: string;
}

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

// The locality is free text: it is compared without capitals or accents.
function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}

// The localities of the catalog, once each, for the location filter.
export function catalogCities(spaces: PublicSpaceCard[]): string[] {
  const byKey = new Map<string, string>();
  for (const space of spaces) {
    if (!byKey.has(normalize(space.city))) byKey.set(normalize(space.city), space.city);
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, "es"));
}

function matchingSlots(space: PublicSpaceCard, date: string) {
  return space.bookableSlots.filter((slot) => !date || argentinaDayKey(slot.startsAt) === date);
}

// The lowest final price of the bookable slots, on the date when there is one.
export function getFromPrice(space: PublicSpaceCard, date = ""): number | null {
  const slots = matchingSlots(space, date);
  if (slots.length === 0) return null;
  return Math.min(...slots.map((slot) => slot.finalPrice));
}

export function filterSpaces(spaces: PublicSpaceCard[], filters: SpaceSearchFilters): PublicSpaceCard[] {
  const range = PRICE_RANGES.find((option) => option.value === filters.priceRange);

  return spaces.filter((space) => {
    if (filters.city && normalize(space.city) !== normalize(filters.city)) return false;
    if (filters.category && space.category !== filters.category) return false;
    if (filters.guests && space.capacity < filters.guests) return false;

    // Only the date and the price depend on the slots, so a space without them is still listed.
    if (!filters.date && !range) return true;
    const slots = matchingSlots(space, filters.date);
    if (slots.length === 0) return false;
    // The range applies to the price the client sees: the final one.
    return !range || slots.some((slot) => slot.finalPrice >= range.minArs && slot.finalPrice < range.maxArs);
  });
}

export type SpaceSort = "recommended" | "price" | "rating";

export function sortSpaces(spaces: PublicSpaceCard[], sort: SpaceSort, date = ""): PublicSpaceCard[] {
  const sorted = [...spaces];
  if (sort === "price") {
    sorted.sort((a, b) => (getFromPrice(a, date) ?? Infinity) - (getFromPrice(b, date) ?? Infinity));
  } else if (sort === "rating") {
    sorted.sort((a, b) => b.ratingAverage - a.ratingAverage);
  } else {
    sorted.sort(
      (a, b) => b.ratingAverage * Math.log10(b.ratingCount + 1) - a.ratingAverage * Math.log10(a.ratingCount + 1)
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

export function filtersFromSearchParams(params: Record<string, string | string[] | undefined>): SpaceSearchFilters {
  const read = (key: string): string => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const guests = Number.parseInt(read("guests"), 10);
  const priceRange = read("price");
  const category = Object.values(SpaceCategory).find((option) => option === read("category")) ?? "";

  return {
    city: read("city"),
    category,
    guests: Number.isFinite(guests) && guests > 0 ? guests : null,
    date: /^\d{4}-\d{2}-\d{2}$/.test(read("date")) ? read("date") : "",
    priceRange: PRICE_RANGES.some((option) => option.value === priceRange) ? priceRange : "",
  };
}
