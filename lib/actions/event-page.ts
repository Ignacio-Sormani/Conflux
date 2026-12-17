"use server";

import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/lib/actions/types";
import { connectToDB } from "@/lib/database";
import { identifyByCode } from "@/lib/data/event-page";
import { countConfirmed } from "@/lib/data/guests";
import { GuestResponse } from "@/lib/enums";
import { checkResponse } from "@/lib/guest-response";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import { guestResponseSchema } from "@/lib/validations";

// The guest answers from the public page, without an account: the code of the
// personal link identifies them. Their response replaces one the client loaded.
export async function respondInvitation(eventId: string, code: string, response: string): Promise<ActionResponse> {
  const parsedResponse = guestResponseSchema.safeParse(response);
  if (!parsedResponse.success) return { success: false, message: "No se pudo registrar tu respuesta" };

  try {
    await connectToDB();
    const identified = await identifyByCode(eventId, code);
    if (!identified) return { success: false, message: "Este enlace no es válido." };
    const { event, guest } = identified;

    const confirmed = await countConfirmed(event._id);
    const check = checkResponse({
      event,
      guest,
      response: parsedResponse.data,
      byClient: false,
      confirmed,
      now: new Date(),
    });
    if (!check.ok) {
      return {
        success: false,
        message:
          check.confirmed !== undefined
            ? "El evento alcanzó su capacidad máxima."
            : "Ya no se registran respuestas.",
      };
    }

    guest.registerResponse(parsedResponse.data, false);
    await guest.save();
    subscribeNotifiers(guest);
    await guest.notifySubscribers(parsedResponse.data === GuestResponse.CONFIRM ? "GUEST_CONFIRMED" : "GUEST_DECLINED");

    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/client/events/${eventId}`, "layout");
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo registrar tu respuesta" };
  }
}
