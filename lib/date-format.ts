// Every date is shown in Rosario time, so server and browser render the same
// text no matter where the code runs.
const TIME_ZONE = "America/Argentina/Buenos_Aires";

const dayFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});

const shortDayFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const monthFormatter = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const longDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const shortDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDay(iso: string): string {
  return capitalize(dayFormatter.format(new Date(iso)));
}

// "sábado 26 de diciembre a las 21:00": the date of an event inside a message to its guests.
export function formatEventDate(iso: string): string {
  return `${dayFormatter.format(new Date(iso)).replace(",", "")} a las ${formatTime(iso)}`;
}

export function formatShortDay(iso: string): string {
  return shortDayFormatter.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

const dayMonthFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: TIME_ZONE,
});

// "12/07 09:00": the start or end of a slot in a table.
export function formatSlotDateTime(iso: string): string {
  return `${dayMonthFormatter.format(new Date(iso))} ${formatTime(iso)}`;
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} a ${formatTime(endIso)}`;
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(new Date(iso));
}

// Built from parts because each browser writes the short Spanish date its own
// way ("12 dic 2026", "12 dic. 2026" or "12 de dic. de 2026").
export function formatShortDate(iso: string): string {
  const parts = shortDateFormatter.formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("day")} ${part("month").replace(".", "")} ${part("year")}`;
}

export function formatMonth(monthKey: string): string {
  return capitalize(monthFormatter.format(new Date(`${monthKey}-15T12:00:00Z`)));
}

export function localDayKey(iso: string): string {
  return iso.slice(0, 10);
}

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});

// "2026-12-25": the Argentine day of a date stored in UTC, to compare it with a date input.
export function argentinaDayKey(iso: string): string {
  return dayKeyFormatter.format(new Date(iso));
}

export function todayDayKey(): string {
  return dayKeyFormatter.format(new Date());
}

const slotDayFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  timeZone: TIME_ZONE,
});

const weekdayFormatter = new Intl.DateTimeFormat("es-AR", { weekday: "long", timeZone: TIME_ZONE });
const numericDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: TIME_ZONE,
});

// "10/07": a short day in a booking list.
export function formatDayMonth(iso: string): string {
  return dayMonthFormatter.format(new Date(iso));
}

// "19/07/2026": a date with its year in a booking message.
export function formatNumericDate(iso: string): string {
  return numericDateFormatter.format(new Date(iso));
}

// "Domingo 19/07", or "Miércoles 20/05/2026" with the year: the day of a booking.
export function formatWeekdayDate(iso: string, withYear = false): string {
  const date = withYear ? formatNumericDate(iso) : formatDayMonth(iso);
  return `${capitalize(weekdayFormatter.format(new Date(iso)))} ${date}`;
}

// "sábado 11/07 a las 09:30": the payment deadline of a booking.
export function formatDeadline(iso: string): string {
  return `${weekdayFormatter.format(new Date(iso))} ${formatDayMonth(iso)} a las ${formatTime(iso)}`;
}

// "Dom 12/07": the day of a slot in the public detail (P-008).
export function formatSlotDay(iso: string): string {
  return capitalize(slotDayFormatter.format(new Date(iso)).replace(",", "").replace(".", ""));
}
