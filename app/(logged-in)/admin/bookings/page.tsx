import { z as zod } from "zod";
import { ReceivedBookingsView } from "@/components/received-bookings/received-bookings-view";
import { getReceivedBookingSpaces, getReceivedBookings } from "@/lib/data/received-bookings";
import { BookingStatus } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";

// Read from the address: an invalid value is ignored instead of failing the page.
const filtersSchema = zod.object({
  clientName: zod
    .string()
    .trim()
    .max(100)
    .transform((clientName) => clientName || undefined)
    .optional()
    .catch(undefined),
  space: objectIdSchema.optional().catch(undefined),
  status: zod.enum(BookingStatus).optional().catch(undefined),
});

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = filtersSchema.parse(await searchParams);
  const [bookings, spaces] = await Promise.all([getReceivedBookings(filters), getReceivedBookingSpaces()]);

  return <ReceivedBookingsView bookings={bookings} spaces={spaces} filters={filters} />;
}
