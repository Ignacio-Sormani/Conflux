import { DAY_MS, startOfArgentinaDay } from "@/lib/argentina-time";
import { SlotStatus } from "@/lib/enums";
import { AvailabilitySlot, type IAvailabilitySlotSchema } from "@/models";

// Each change only applies if the slot is still in the expected status, so when
// two clients book the same slot at once only one of them gets it.

function earliestBookableStart() {
  return new Date(Date.now() + DAY_MS);
}

export function isSlotAvailable(slot: Pick<IAvailabilitySlotSchema, "status" | "startsAt">) {
  return slot.status === SlotStatus.AVAILABLE && slot.startsAt > earliestBookableStart();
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

export function releaseSlot(slotId: string) {
  return AvailabilitySlot.findOneAndUpdate(
    { _id: slotId, status: { $in: [SlotStatus.BLOCKED, SlotStatus.RESERVED] } },
    { status: SlotStatus.AVAILABLE },
    { returnDocument: "after" }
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
