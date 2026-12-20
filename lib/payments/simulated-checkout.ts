"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { registerApprovedPayment } from "@/lib/payment-confirmation";
import { INSTALLMENT_COUNTS, paymentMethodLabel, TEST_PAYMENT_METHODS } from "@/lib/payments/gateway";
import { objectIdSchema } from "@/lib/validations";
import { Booking } from "@/models";
import type { ActionResponse } from "@/lib/actions/types";

//! Mercado Pago mock: the simulated checkout approves the payment here and hands its result to the platform,
//! where the real gateway reports it to the notifications route.

export async function payAtGateway(bookingId: string, _prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(bookingId).success) return { success: false, message: "No autorizado" };

  const method = TEST_PAYMENT_METHODS.find((option) => option.id === formData.get("method"))?.id;
  if (!method) return { success: false, message: "Elegí un medio de pago" };
  const installments = INSTALLMENT_COUNTS.find((count) => count === Number(formData.get("installments"))) ?? 1;

  let confirmed;
  try {
    await connectToDB();
    if (!(await Booking.exists({ _id: bookingId, client: client.id }))) return { success: false, message: "Reserva no encontrada" };
    confirmed = await registerApprovedPayment(bookingId, {
      paymentMethod: paymentMethodLabel(method, installments),
      reference: `MP-${randomUUID().slice(0, 8).toUpperCase()}`,
    });
  } catch {
    return { success: false, message: "No se pudo procesar el pago" };
  }

  revalidatePath("/client/bookings", "layout");
  revalidatePath("/explore", "layout");
  revalidatePath("/admin/spaces", "layout");
  redirect(confirmed ? `/client/bookings/${bookingId}/confirmed` : `/client/bookings/${bookingId}`);
}
