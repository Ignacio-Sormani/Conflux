import { HomeView } from "@/components/home/home-view";
import { PLANS } from "@/lib/plans";
import { MOCK_CITIES, MOCK_MIN_DATE } from "@/lib/mocks/routes";
import { SPACES } from "@/lib/mocks/spaces";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS, SPACE_DETAIL_HREF } from "@/lib/routes";
import { sortSpaces } from "@/lib/space-search";

export default async function LandingPage() {
  const account = await getPublicAccount();

  return (
    <HomeView
      featuredSpaces={sortSpaces(SPACES, "recommended").slice(0, 3)}
      cities={MOCK_CITIES}
      plans={Object.values(PLANS)}
      minDate={MOCK_MIN_DATE}
      detailHrefBase={SPACE_DETAIL_HREF}
      links={PUBLIC_LINKS}
      account={account}
    />
  );
}
