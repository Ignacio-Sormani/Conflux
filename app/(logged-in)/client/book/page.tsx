import { notFound } from "next/navigation";
import { BookingForm } from "@/components/bookings/booking-form";
import { calculateBookingPrice } from "@/lib/actions/bookings";
import { getBookingForm } from "@/lib/data/bookings";
import { SPACE_DETAIL_HREF } from "@/lib/routes";
import { objectIdSchema } from "@/lib/validations";

// CU-002-002: the client chose "Reservar" on a slot of the space detail.
export default async function BookSpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { space, slot } = await searchParams;
  if (!objectIdSchema.safeParse(space).success || !objectIdSchema.safeParse(slot).success) notFound();

  const form = await getBookingForm(slot as string, space as string);
  if (!form) notFound();

  const initialBreakdown = form.isAvailable
    ? await calculateBookingPrice({ slotId: form.slot.id, serviceIds: [], packIds: [] })
    : null;

  return <BookingForm form={form} initialBreakdown={initialBreakdown} spaceHref={`${SPACE_DETAIL_HREF}/${form.space.id}`} />;
}
