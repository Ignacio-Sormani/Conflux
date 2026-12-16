import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import { SlotStatus } from "@/lib/enums";
import { AvailabilitySlot, type IAvailabilitySlotSchema } from "@/models";

// Each change only applies if the slot is still in the expected status, so when
// two clients book the same slot at once only one of them gets it.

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

// Returns null if another client already holds the slot or it starts within 24 hours.
export function blockSlot(slotId: string) {
  return AvailabilitySlot.findOneAndUpdate(
    { _id: slotId, status: SlotStatus.AVAILABLE, startsAt: { $gt: earliestBookableStart() } },
    { status: SlotStatus.BLOCKED },
    { returnDocument: "after" }
  );
}

export function reserveSlot(slotId: string) {
  return AvailabilitySlot.findOneAndUpdate(
    { _id: slotId, status: SlotStatus.BLOCKED },
    { status: SlotStatus.RESERVED },
    { returnDocument: "after" }
  );
}

// A slot released within its last 24 hours can no longer be booked, so it expires.
export async function releaseSlot(slotId: string) {
  const heldStatuses = { $in: [SlotStatus.BLOCKED, SlotStatus.RESERVED] };
  const slot = await AvailabilitySlot.findOne({ _id: slotId, status: heldStatuses }).select("startsAt").lean();
  if (!slot) return null;

  const status = slot.startsAt > earliestBookableStart() ? SlotStatus.AVAILABLE : SlotStatus.EXPIRED;
  return AvailabilitySlot.findOneAndUpdate({ _id: slotId, status: heldStatuses }, { status }, { returnDocument: "after" });
}

// For the scheduled job: stores the expiration of the slots that entered their last 24 hours.
export function expireSlots() {
  return AvailabilitySlot.updateMany(
    { status: SlotStatus.AVAILABLE, startsAt: { $lte: earliestBookableStart() } },
    { status: SlotStatus.EXPIRED }
  );
}

export function findAvailableSlots(spaceId: string, day?: Date) {
  const startsAt: { $gt: Date; $gte?: Date; $lt?: Date } = { $gt: earliestBookableStart() };
  if (day) {
    const dayStart = startOfArgentinaDay(day);
    startsAt.$gte = dayStart;
    startsAt.$lt = new Date(dayStart.getTime() + DAY_MS);
  }

  return AvailabilitySlot.find({ space: spaceId, status: SlotStatus.AVAILABLE, startsAt })
    .sort({ startsAt: 1 })
    .lean();
}
