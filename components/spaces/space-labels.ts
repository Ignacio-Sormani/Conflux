import { SpaceCategory } from "@/lib/enums";

export const SPACE_CATEGORY_LABELS: Record<SpaceCategory, string> = {
  [SpaceCategory.SOCIAL]: "Social",
  [SpaceCategory.CORPORATE]: "Corporativo",
  [SpaceCategory.RECREATIONAL]: "Recreativo",
  [SpaceCategory.CONFERENCE]: "Conferencia",
  [SpaceCategory.CULTURAL]: "Cultural",
  [SpaceCategory.SPORTS]: "Deportivo",
  [SpaceCategory.OTHER]: "Otro",
};
