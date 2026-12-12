import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { BookingConfirmedView } from "@/components/bookings/booking-confirmed-view";
import { describePayment, resolveBookingSelection } from "@/lib/mocks/booking";

const WITHDRAWAL_DAYS = 10;

export default async function BookingConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selection = resolveBookingSelection(params);
  if (!selection) notFound();

  const session = await auth();
  const method = typeof params.method === "string" ? params.method : "credit";
  const installments = Number(typeof params.installments === "string" ? params.installments : 1);

  const freeCancellationUntil = new Date();
  freeCancellationUntil.setUTCDate(freeCancellationUntil.getUTCDate() + WITHDRAWAL_DAYS);

  return (
    <BookingConfirmedView
      paymentReference="MP-0000-0000"
      space={selection.space}
      slot={selection.slot}
      services={selection.services}
      packs={selection.packs}
      breakdown={selection.breakdown}
      paymentLabel={describePayment(method, Number.isFinite(installments) ? installments : 1)}
      clientEmail={session?.user?.email ?? ""}
      freeCancellationUntil={freeCancellationUntil.toISOString()}
      bookingsHref="/client/bookings"
      linkEventHref="/client/events"
    />
  );
}
