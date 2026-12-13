import { SPACES } from "@/lib/mocks/spaces";

// Fixed "today" for the sample data, so the available dates stay coherent no
// matter when the screens are opened.
export const MOCK_MIN_DATE = "2026-11-04";

export const MOCK_CITIES = Array.from(new Set(SPACES.map((space) => space.city))).sort();
