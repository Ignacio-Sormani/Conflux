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

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDay(iso: string): string {
  return capitalize(dayFormatter.format(new Date(iso)));
}

export function formatShortDay(iso: string): string {
  return shortDayFormatter.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} a ${formatTime(endIso)}`;
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(new Date(iso));
}

export function formatMonth(monthKey: string): string {
  return capitalize(monthFormatter.format(new Date(`${monthKey}-15T12:00:00Z`)));
}

export function localDayKey(iso: string): string {
  return iso.slice(0, 10);
}
