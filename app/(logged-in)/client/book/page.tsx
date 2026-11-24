import { notFound } from "next/navigation";
import { BookSpaceView } from "@/components/bookings/book-space-view";
import { resolveBookingSelection } from "@/lib/mocks/booking";
import { BOOKING_HREF, SPACE_DETAIL_HREF } from "@/lib/routes";

export default async function BookSpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const selection = resolveBookingSelection(await searchParams);
  if (!selection) notFound();

  return (
    <BookSpaceView
      space={selection.space}
      slot={selection.slot}
      initialServiceIds={selection.services.map((s) => s.id)}
      initialPackIds={selection.packs.map((p) => p.id)}
      spaceHref={`${SPACE_DETAIL_HREF}/${selection.space.id}`}
      paymentHref={`${BOOKING_HREF}/payment`}
    />
  );
}
