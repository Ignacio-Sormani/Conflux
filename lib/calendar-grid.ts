// Month grid helpers on "YYYY-MM" / "YYYY-MM-DD" keys, computed in UTC so the
// grid never shifts with the browser's timezone.

export const WEEKDAY_INITIALS = ["L", "M", "M", "J", "V", "S", "D"];

export function monthKeyOf(day: string): string {
  return day.slice(0, 7);
}

export function shiftMonth(monthKey: string, step: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + step, 1)).toISOString().slice(0, 7);
}

export function monthCells(monthKey: string): (string | null)[] {
  const [year, month] = monthKey.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const padding = (first.getUTCDay() + 6) % 7;
  return [
    ...Array.from({ length: padding }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => `${monthKey}-${String(i + 1).padStart(2, "0")}`
    ),
  ];
}
