import { DAY_MS } from "@/lib/argentina-time";
import { SlotStatus } from "@/lib/enums";
// Only types: the slot model imports this file.
import type { IAvailabilitySlotSchema } from "@/models/availability-slot";

// A slot is booked more than 24 hours before its start; from then on it expires.
export function earliestBookableStart() {
  return new Date(Date.now() + DAY_MS);
}

export function isSlotAvailable(slot: Pick<IAvailabilitySlotSchema, "status" | "startsAt">) {
  return slot.status === SlotStatus.AVAILABLE && slot.startsAt > earliestBookableStart();
}

// The status as of now: an available slot that already entered its last 24 hours
// is expired even before the scheduled job stores it.
export function currentSlotStatus(slot: Pick<IAvailabilitySlotSchema, "status" | "startsAt">) {
  return slot.status === SlotStatus.AVAILABLE && slot.startsAt <= earliestBookableStart()
    ? SlotStatus.EXPIRED
    : slot.status;
}
