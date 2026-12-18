"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WEEKDAY_INITIALS, monthCells, monthKeyOf, shiftMonth } from "@/lib/calendar-grid";
import { formatMonth, formatTime, localDayKey } from "@/lib/date-format";
import type { CalendarSpace } from "@/lib/data/dashboards";
import { cn } from "@/lib/utils";

// Spaces keep a fixed color, and the legend and labels carry the identity so
// it never relies on color alone.

interface OccupancySpace extends CalendarSpace {
  shortName: string;
  tone: "primary" | "secondary";
}

interface OccupancyCalendarProps {
  spaces: CalendarSpace[];
  initialMonth: string;
  highlightDay?: string;
}

// "Salón Imperial" → "Imperial", "Terraza del Río" → "Terraza": short enough for a day cell.
function shortName(name: string): string {
  return name.replace(/^(Salón|Quinta|Quincho|Sala)\s+/, "").split(" ")[0];
}

const TONES = {
  primary: { dot: "bg-primary-500", soft: "bg-primary-100", ring: "ring-primary-400" },
  secondary: { dot: "bg-secondary-500", soft: "bg-secondary-100", ring: "ring-secondary-400" },
};

export function OccupancyCalendar({ spaces: calendarSpaces, initialMonth, highlightDay }: OccupancyCalendarProps) {
  const [monthKey, setMonthKey] = React.useState(initialMonth);

  const spaces: OccupancySpace[] = calendarSpaces.map((space, index) => ({
    ...space,
    shortName: shortName(space.name),
    tone: index % 2 === 0 ? "primary" : "secondary",
  }));
  const entries = spaces.flatMap((space) =>
    space.slots.map((slot) => ({ space, slot, day: localDayKey(slot.startsAt) }))
  );
  const months = Array.from(new Set([initialMonth, ...entries.map((e) => monthKeyOf(e.day))])).sort();
  const monthEntries = entries.filter((e) => monthKeyOf(e.day) === monthKey);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMonthKey(shiftMonth(monthKey, -1))}
            disabled={monthKey <= months[0]}
            aria-label="Mes anterior"
            className="flex size-10 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
          >
            <ChevronLeft className="size-4" />
          </button>
          <p className="min-w-40 text-center font-heading text-sm font-semibold text-neutral-900">
            {formatMonth(monthKey)}
          </p>
          <button
            type="button"
            onClick={() => setMonthKey(shiftMonth(monthKey, 1))}
            disabled={monthKey >= months[months.length - 1]}
            aria-label="Mes siguiente"
            className="flex size-10 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 disabled:opacity-30"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
          {spaces.map((space) => (
            <li key={space.id} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", TONES[space.tone].dot)} />
              {space.name}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full border border-dashed border-neutral-400" />
            Libre
          </li>
        </ul>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-neutral-400">
        {WEEKDAY_INITIALS.map((weekday, i) => (
          <span key={i} className="py-1">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthCells(monthKey).map((day, i) => {
          if (!day) return <span key={`pad-${i}`} />;
          const dayEntries = monthEntries
            .filter((e) => e.day === day)
            .sort((a, b) => a.slot.startsAt.localeCompare(b.slot.startsAt));
          const isHighlighted = day === highlightDay;
          return (
            <div
              key={day}
              className={cn(
                "min-h-14 rounded-lg border p-1 sm:min-h-20 sm:p-1.5",
                dayEntries.length > 0 ? "border-neutral-200 bg-white" : "border-transparent bg-neutral-50",
                isHighlighted && "ring-2 ring-secondary-500 ring-offset-1"
              )}
            >
              <span className="block text-[11px] font-semibold text-neutral-500 sm:text-xs">
                {Number(day.slice(8))}
              </span>
              <div className="mt-1 flex flex-wrap gap-1 sm:hidden">
                {dayEntries.map(({ space, slot }) => (
                  <span
                    key={slot.id}
                    className={cn(
                      "size-2 rounded-full",
                      slot.isReserved
                        ? TONES[space.tone].dot
                        : "border border-dashed border-neutral-400"
                    )}
                  />
                ))}
              </div>
              <ul className="mt-1 hidden space-y-1 sm:block">
                {dayEntries.map(({ space, slot }) => {
                  const booked = slot.isReserved;
                  return (
                    <li
                      key={slot.id}
                      className={cn(
                        "flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight text-neutral-800",
                        booked ? TONES[space.tone].soft : "border border-dashed border-neutral-300 text-neutral-500"
                      )}
                      title={`${space.name}, ${formatTime(slot.startsAt)}: ${booked ? "reservado" : "libre"}`}
                    >
                      {booked && <span className={cn("size-1.5 shrink-0 rounded-full", TONES[space.tone].dot)} />}
                      <span className="truncate">
                        {space.shortName} {formatTime(slot.startsAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
