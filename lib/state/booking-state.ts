import { withdrawalDeadline } from "@/lib/argentina-time";
import { BookingStatus } from "@/lib/enums";
import { StateError } from "@/lib/state/state-error";
import type { IAvailabilitySlotSchema } from "@/models/availability-slot";
import type { BookingDocument } from "@/models/booking";

export abstract class BookingState {
  abstract readonly status: BookingStatus;

  confirm(_booking: BookingDocument) {
    throw new StateError("La reserva no puede pagarse en su estado actual");
  }

  cancel(_booking: BookingDocument) {
    throw new StateError("La reserva no puede cancelarse en su estado actual");
  }

  cancelOutOfTerm(_booking: BookingDocument) {
    throw new StateError("La reserva no puede cancelarse en su estado actual");
  }

  expire(_booking: BookingDocument) {
    throw new StateError("La reserva no puede vencer en su estado actual");
  }

  complete(_booking: BookingDocument) {
    throw new StateError("La reserva no puede completarse en su estado actual");
  }

  canBeCancelled(_booking: BookingDocument) {
    return false;
  }

  acceptsPayment() {
    return false;
  }

  acceptsRating() {
    return false;
  }
}

// The state reads the slot dates through the booking, so it must be loaded with them.
function slotOf(booking: BookingDocument) {
  if (!booking.populated("slot")) {
    throw new Error("Load the booking with its slot before changing its state");
  }
  return booking.slot as unknown as IAvailabilitySlotSchema;
}

class PendingPaymentBooking extends BookingState {
  readonly status = BookingStatus.PENDING_PAYMENT;

  confirm(booking: BookingDocument) {
    booking.confirmedAt = new Date();
    booking.changeState(STATES[BookingStatus.CONFIRMED]);
  }

  cancel(booking: BookingDocument) {
    booking.changeState(STATES[BookingStatus.CANCELLED]);
  }

  expire(booking: BookingDocument) {
    if (new Date() < booking.paymentDueAt) {
      throw new StateError("La reserva todavía está dentro del plazo de pago");
    }
    booking.changeState(STATES[BookingStatus.CANCELLED]);
  }

  canBeCancelled() {
    return true;
  }

  acceptsPayment() {
    return true;
  }
}

class ConfirmedBooking extends BookingState {
  readonly status = BookingStatus.CONFIRMED;

  canBeCancelled(booking: BookingDocument) {
    const now = new Date();
    return (
      booking.confirmedAt !== undefined &&
      now <= withdrawalDeadline(booking.confirmedAt) &&
      now < slotOf(booking).startsAt
    );
  }

  cancel(booking: BookingDocument) {
    if (!this.canBeCancelled(booking)) {
      throw new StateError("Ya pasó el plazo para cancelar la reserva sin costo");
    }
    booking.changeState(STATES[BookingStatus.CANCELLED]);
  }

  cancelOutOfTerm(booking: BookingDocument) {
    booking.changeState(STATES[BookingStatus.CANCELLED]);
  }

  complete(booking: BookingDocument) {
    if (new Date() < slotOf(booking).endsAt) {
      throw new StateError("La reserva todavía no se realizó");
    }
    booking.changeState(STATES[BookingStatus.COMPLETED]);
  }
}

class CompletedBooking extends BookingState {
  readonly status = BookingStatus.COMPLETED;

  acceptsRating() {
    return true;
  }
}

class CancelledBooking extends BookingState {
  readonly status = BookingStatus.CANCELLED;
}

const STATES: Record<BookingStatus, BookingState> = {
  [BookingStatus.PENDING_PAYMENT]: new PendingPaymentBooking(),
  [BookingStatus.CONFIRMED]: new ConfirmedBooking(),
  [BookingStatus.COMPLETED]: new CompletedBooking(),
  [BookingStatus.CANCELLED]: new CancelledBooking(),
};

export function bookingState(status: BookingStatus) {
  return STATES[status];
}
