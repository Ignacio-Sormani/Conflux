import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import { EventStatus } from "@/lib/enums";
import { StateError } from "@/lib/state/state-error";
import type { EventDocument } from "@/models/event";

export abstract class EventState {
  abstract readonly status: EventStatus;

  confirm(_event: EventDocument) {
    throw new StateError("El evento no puede confirmarse en su estado actual");
  }

  cancel(_event: EventDocument) {
    throw new StateError("El evento no puede cancelarse en su estado actual");
  }

  expire(_event: EventDocument) {
    throw new StateError("El evento no puede vencer en su estado actual");
  }

  finalize(_event: EventDocument) {
    throw new StateError("El evento no puede finalizarse en su estado actual");
  }

  acceptsLinking() {
    return false;
  }

  acceptsMailings() {
    return false;
  }
}

class CreatedEvent extends EventState {
  readonly status = EventStatus.CREATED;

  confirm(event: EventDocument) {
    if (!event.place) {
      throw new StateError("Definí el lugar del evento antes de confirmarlo");
    }
    if (event.date.getTime() - Date.now() <= DAY_MS) {
      throw new StateError("El evento se confirma con más de 24 horas de anticipación");
    }
    event.changeState(STATES[EventStatus.CONFIRMED]);
  }

  cancel(event: EventDocument) {
    event.changeState(STATES[EventStatus.CANCELLED]);
  }

  expire(event: EventDocument) {
    const endOfNextDay = startOfArgentinaDay(event.date).getTime() + 2 * DAY_MS;
    if (Date.now() < endOfNextDay) {
      throw new StateError("El evento todavía puede confirmarse");
    }
    event.changeState(STATES[EventStatus.CANCELLED]);
  }

  acceptsLinking() {
    return true;
  }
}

class ConfirmedEvent extends EventState {
  readonly status = EventStatus.CONFIRMED;

  cancel(event: EventDocument) {
    event.changeState(STATES[EventStatus.CANCELLED]);
  }

  finalize(event: EventDocument) {
    if (new Date() < startOfArgentinaDay(event.date)) {
      throw new StateError("El evento se finaliza desde el día de su fecha");
    }
    event.changeState(STATES[EventStatus.FINALIZED]);
  }

  acceptsMailings() {
    return true;
  }
}

class FinalizedEvent extends EventState {
  readonly status = EventStatus.FINALIZED;
}

class CancelledEvent extends EventState {
  readonly status = EventStatus.CANCELLED;
}

const STATES: Record<EventStatus, EventState> = {
  [EventStatus.CREATED]: new CreatedEvent(),
  [EventStatus.CONFIRMED]: new ConfirmedEvent(),
  [EventStatus.FINALIZED]: new FinalizedEvent(),
  [EventStatus.CANCELLED]: new CancelledEvent(),
};

export function eventState(status: EventStatus) {
  return STATES[status];
}
