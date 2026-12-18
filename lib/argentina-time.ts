// Argentina has no daylight saving time, so its local time is always UTC-3.
const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000;

export const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfArgentinaDay(date: Date) {
  const local = new Date(date.getTime() - ARGENTINA_OFFSET_MS);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() + ARGENTINA_OFFSET_MS);
}

export function startOfArgentinaMonth(date: Date) {
  const local = new Date(date.getTime() - ARGENTINA_OFFSET_MS);
  local.setUTCDate(1);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() + ARGENTINA_OFFSET_MS);
}

function isWeekend(dayStart: Date) {
  const weekday = new Date(dayStart.getTime() - ARGENTINA_OFFSET_MS).getUTCDay();
  return weekday === 0 || weekday === 6;
}

// Ten calendar days after the payment; if the last one is not a business day,
// the deadline moves to the next business day.
export function withdrawalDeadline(paidAt: Date) {
  let lastDay = new Date(startOfArgentinaDay(paidAt).getTime() + 10 * DAY_MS);
  //! Count national holidays as non-business days, not only weekends
  while (isWeekend(lastDay)) {
    lastDay = new Date(lastDay.getTime() + DAY_MS);
  }
  return new Date(lastDay.getTime() + DAY_MS - 1);
}
