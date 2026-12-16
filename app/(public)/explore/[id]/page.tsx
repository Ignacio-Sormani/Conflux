import { notFound } from "next/navigation";
import { favoriteAccess } from "@/components/spaces/space-card";
import { SpaceDetailView } from "@/components/spaces/space-detail-view";
import { getPublicSpaceDetail } from "@/lib/data/spaces";
import { todayDayKey } from "@/lib/date-format";
import { getPublicAccount } from "@/lib/public-account";
import { PUBLIC_LINKS } from "@/lib/routes";
import { filtersFromSearchParams } from "@/lib/space-search";
import { objectIdSchema } from "@/lib/validations";

export default async function SpaceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const [space, account] = await Promise.all([getPublicSpaceDetail(id), getPublicAccount()]);
  if (!space) notFound();

  const { date } = filtersFromSearchParams(await searchParams);

  return (
    <SpaceDetailView
      space={space}
      links={PUBLIC_LINKS}
      account={account}
      backHref={PUBLIC_LINKS.explore}
      favorite={favoriteAccess(account, `/explore/${id}`)}
      minDate={todayDayKey()}
      initialDate={date}
    />
  );
}
