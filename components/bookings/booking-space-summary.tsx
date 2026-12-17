import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { SpaceImageView } from "@/components/spaces/space-illustration";
import type { BookingSlot, BookingSpace } from "@/lib/data/bookings";
import { formatDay, formatTimeRange } from "@/lib/date-format";

interface BookingSpaceSummaryProps {
  space: BookingSpace;
  slot: BookingSlot;
  // "Cambiar horario" goes back to the space to pick another slot.
  changeHref?: string;
}

// The space and the slot of a booking: its first image, the address, the day and the hours.
export function BookingSpaceSummary({ space, slot, changeHref }: BookingSpaceSummaryProps) {
  return (
    <div className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <SpaceImageView image={space.cover} alt={space.name} className="size-20 shrink-0 overflow-hidden rounded-xl sm:size-24" />
      <div className="min-w-0 flex-1">
        <p className="font-heading text-base font-semibold text-neutral-900">{space.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-neutral-500">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {space.street} {space.number}, {space.city}
          </span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-700">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-primary-500" />
            {formatDay(slot.startsAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-primary-500" />
            {formatTimeRange(slot.startsAt, slot.endsAt)}
          </span>
          {changeHref && (
            <Link href={changeHref} className="font-medium text-primary-700 hover:text-primary-800">
              Cambiar horario
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
