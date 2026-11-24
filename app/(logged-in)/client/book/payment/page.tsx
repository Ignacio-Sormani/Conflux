import { notFound } from "next/navigation";
import { BookingPaymentView } from "@/components/bookings/booking-payment-view";
import { resolveBookingSelection, selectionToQuery } from "@/lib/mocks/booking";
import { BOOKING_HREF, SPACE_DETAIL_HREF } from "@/lib/routes";

const DAY_MS = 24 * 60 * 60 * 1000;

function getPaymentDueAt(eventStartsAt: string): string {
  const eventStart = new Date(eventStartsAt).getTime();
  return new Date(Math.min(Date.now() + DAY_MS, eventStart - DAY_MS)).toISOString();
}

export default async function BookingPaymentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const selection = resolveBookingSelection(await searchParams);
  if (!selection) notFound();

  const dueAt = getPaymentDueAt(selection.slot.startsAt);

  const checkoutQuery = selectionToQuery({
    spaceId: selection.space.id,
    slotId: selection.slot.id,
    serviceIds: selection.services.map((s) => s.id),
    packIds: selection.packs.map((p) => p.id),
    extra: { method: "credit", installments: "6" },
  });

  return (
    <BookingPaymentView
      space={selection.space}
      slot={selection.slot}
      services={selection.services}
      packs={selection.packs}
      breakdown={selection.breakdown}
      dueAt={dueAt}
      bookingsHref="/client/bookings"
      cancelHref={`${SPACE_DETAIL_HREF}/${selection.space.id}`}
      checkoutHref={`${BOOKING_HREF}/confirmed?${checkoutQuery}`}
    />
  );
}
