import { notFound } from "next/navigation";
import { BookingDetailView } from "@/components/bookings/booking-detail-view";
import { ResultToast } from "@/components/work-screen/result-toast";
import { getBookingDetail } from "@/lib/data/bookings";
import { objectIdSchema } from "@/lib/validations";

// The payment (CU-002-003, step 9), the rating (CU-002-006, step 5) and the
// event linking (CU-002-009, step 5) end here.
const SAVED_MESSAGES: Record<string, string> = {
  paid: "Pago confirmado. Te enviamos el comprobante por correo.",
  rated: "Calificación registrada",
  linked: "Evento vinculado",
  "event-linked": "Evento creado y vinculado",
};

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) notFound();

  const booking = await getBookingDetail(id);
  if (!booking) notFound();

  const { saved } = await searchParams;

  return (
    <>
      <ResultToast message={typeof saved === "string" ? SAVED_MESSAGES[saved] : undefined} />
      <BookingDetailView booking={booking} />
    </>
  );
}
