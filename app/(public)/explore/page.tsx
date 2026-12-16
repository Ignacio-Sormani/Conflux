import { favoriteAccess } from "@/components/spaces/space-card";
import { ExploreView } from "@/components/spaces/explore-view";
import { getPublishedSpaces } from "@/lib/data/spaces";
import { todayDayKey } from "@/lib/date-format";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS, SPACE_DETAIL_HREF } from "@/lib/routes";
import { catalogCities, filtersFromSearchParams, filtersToSearchParams } from "@/lib/space-search";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialFilters = filtersFromSearchParams(await searchParams);
  const [account, spaces] = await Promise.all([getPublicAccount(), getPublishedSpaces()]);
  const query = filtersToSearchParams(initialFilters).toString();

  return (
    <ExploreView
      spaces={spaces}
      cities={catalogCities(spaces)}
      initialFilters={initialFilters}
      minDate={todayDayKey()}
      detailHrefBase={SPACE_DETAIL_HREF}
      links={PUBLIC_LINKS}
      account={account}
      favorite={favoriteAccess(account, query ? `/explore?${query}` : "/explore")}
    />
  );
}
