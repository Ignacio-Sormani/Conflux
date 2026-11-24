import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { SpaceImageView } from "@/components/spaces/space-illustration";
import { formatDay, formatTimeRange } from "@/lib/date-format";
import type { AvailabilitySlot, Space } from "@/lib/mocks/types";

interface BookingSpaceSummaryProps {
  space: Space;
  slot: AvailabilitySlot;
  changeHref?: string;
}

export function BookingSpaceSummary({ space, slot, changeHref }: BookingSpaceSummaryProps) {
  const cover = [...space.images].sort((a, b) => a.order - b.order)[0];

  return (
    <div className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <SpaceImageView
        image={cover}
        alt={space.name}
        className="size-20 shrink-0 overflow-hidden rounded-xl sm:size-24"
      />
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
