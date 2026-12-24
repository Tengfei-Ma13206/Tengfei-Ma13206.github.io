// Move a known count by whole publishing-calendar days. A new streak starts at one.
const DAY_MS = 86_400_000;
export function countCalendarDays(start, through, countAtStart = 1) {
  const first = Date.parse(start + "T00:00:00Z");
  const last = Date.parse(through + "T00:00:00Z");
  if (!Number.isFinite(first) || !Number.isFinite(last) || !Number.isSafeInteger(countAtStart)) return 0;
  return Math.max(0, countAtStart + (last - first) / DAY_MS);
}
export function localDate(date, timeZone="Asia/Shanghai") {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const values=Object.fromEntries(parts.map(({type,value})=>[type,value]));
  return values.year+"-"+values.month+"-"+values.day;
}
export function refreshStreak(root = document, now = new Date()) {
  for (const el of root.querySelectorAll("[data-streak-as-of], [data-streak-start]")) {
    const { streakAsOf, streakBase, streakStart, streakTimezone } = el.dataset;
    const today = localDate(now, streakTimezone);
    const count = countCalendarDays(streakAsOf ?? streakStart, today, Number(streakBase ?? 1));
    el.querySelector("[data-streak-count]").textContent = String(count);
  }
}
