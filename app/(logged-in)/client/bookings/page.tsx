import { z as zod } from "zod";
import { BookingsView } from "@/components/bookings/bookings-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { filterClientBookings, getBookingSummary, getClientBookings } from "@/lib/data/bookings";
import { formatDeadline } from "@/lib/date-format";
import { BookingStatus } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";

const paramsSchema = zod.object({
  status: zod.enum(BookingStatus).optional().catch(undefined),
  created: objectIdSchema.optional().catch(undefined),
});

export default async function ClientBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { status, created } = paramsSchema.parse(await searchParams);
  const bookings = status ? await filterClientBookings(status) : await getClientBookings();

  // CU-002-002, step 8: the booking was left pending, with the date and time it can be paid until.
  const createdBooking = created ? await getBookingSummary(created) : null;
  const createdMessage =
    createdBooking && `Tu reserva quedó pendiente de pago. Podés pagarla hasta el ${formatDeadline(createdBooking.paymentDueAt)}.`;

  return (
    <>
      <ResultToast message={createdMessage ?? undefined} />
      <BookingsView bookings={bookings} status={status} />
    </>
  );
}
