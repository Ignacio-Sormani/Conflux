import { notFound } from "next/navigation";
import { SpaceDetailView } from "@/components/spaces/space-detail-view";
import { MOCK_MIN_DATE } from "@/lib/mocks/routes";
import { getSpaceById } from "@/lib/mocks/spaces";
import { getPublicAccount } from "@/lib/public-account";
import { BOOKING_HREF, PUBLIC_LINKS } from "@/lib/routes";
import { filtersFromSearchParams } from "@/lib/space-search";

export default async function SpaceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const space = getSpaceById(id);
  if (!space) notFound();

  const { date } = filtersFromSearchParams(await searchParams);
  const account = await getPublicAccount();

  return (
    <SpaceDetailView
      space={space}
      links={PUBLIC_LINKS}
      account={account}
      backHref={PUBLIC_LINKS.explore}
      bookingHref={BOOKING_HREF}
      minDate={MOCK_MIN_DATE}
      initialDate={date}
    />
  );
}
