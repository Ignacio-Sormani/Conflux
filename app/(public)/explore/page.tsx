import { ExploreView } from "@/components/spaces/explore-view";
import { MOCK_CITIES, MOCK_MIN_DATE } from "@/lib/mocks/routes";
import { SPACES } from "@/lib/mocks/spaces";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS, SPACE_DETAIL_HREF } from "@/lib/routes";
import { filtersFromSearchParams } from "@/lib/space-search";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialFilters = filtersFromSearchParams(await searchParams);
  const account = await getPublicAccount();

  return (
    <ExploreView
      spaces={SPACES}
      cities={MOCK_CITIES}
      initialFilters={initialFilters}
      minDate={MOCK_MIN_DATE}
      detailHrefBase={SPACE_DETAIL_HREF}
      links={PUBLIC_LINKS}
      account={account}
    />
  );
}
