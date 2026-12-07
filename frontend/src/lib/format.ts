// Display formats from the design guidelines: PKR prices, short date ranges, display codes (D21).

export const pkr = (amount: number) => `PKR ${amount.toLocaleString("en-US")}`;

// D21: codes are formatted from the numeric IDs, never stored.
export const listingCode = (id: number) => `SL-L-${String(id).padStart(4, "0")}`;

// API dates are "YYYY-MM-DD"; reading the parts avoids a time-zone shift to the day before.
export function parseDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dayKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const month = (d: Date) => d.toLocaleString("en-GB", { month: "short" });

// "12–15 Dec", or "28 Dec – 2 Jan" across months (#299, #395).
export function daysLabel(start: string, end: string) {
  const a = parseDay(start);
  const b = parseDay(end);
  if (start === end) return `${a.getDate()} ${month(a)}`;
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()}–${b.getDate()} ${month(b)}`;
  return `${a.getDate()} ${month(a)} – ${b.getDate()} ${month(b)}`;
}

export const bookingCode = (id: number) => `SL-B-${String(id).padStart(4, "0")}`;

// DECISIONS 7 Dec 2026: rent for 3, 5 or 7 days is the 3-day price ÷ 3 × days, rounded (as the server).
export const rentFor = (price: number, days: number) => Math.floor((price * days * 2 + 3) / 6);

export function addDays(day: string, n: number) {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

// "Fri 12 Dec" in the request date boxes (#177).
export const longDay = (day: string) => parseDay(day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
