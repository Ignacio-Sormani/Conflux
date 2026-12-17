import { HomeView } from "@/components/home/home-view";
import { favoriteAccess } from "@/components/spaces/space-card";
import { getPublishedSpaces } from "@/lib/data/spaces";
import { todayDayKey } from "@/lib/date-format";
import { PLANS } from "@/lib/plans";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS, SPACE_DETAIL_HREF } from "@/lib/routes";
import { catalogCities, EMPTY_FILTERS, filterSpaces, sortSpaces } from "@/lib/space-search";

export default async function LandingPage() {
  const [account, spaces] = await Promise.all([getPublicAccount(), getPublishedSpaces()]);

  return (
    <HomeView
      featuredSpaces={sortSpaces(filterSpaces(spaces, EMPTY_FILTERS), "recommended").slice(0, 3)}
      cities={catalogCities(spaces)}
      plans={Object.values(PLANS)}
      minDate={todayDayKey()}
      detailHrefBase={SPACE_DETAIL_HREF}
      links={PUBLIC_LINKS}
      account={account}
      favorite={favoriteAccess(account, "/")}
    />
  );
}
