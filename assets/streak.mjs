// Inclusive calendar-day counting in the creator's publishing time zone.
const DAY_MS = 86_400_000;
export function countCalendarDays(start, through) {
  const first = Date.parse(start+"T00:00:00Z"), last = Date.parse(through+"T00:00:00Z");
  if (!Number.isFinite(first) || !Number.isFinite(last)) return 0;
  return Math.max(0, Math.round((last-first)/DAY_MS)+1);
}
export function localDate(date, timeZone="Asia/Shanghai") {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const values=Object.fromEntries(parts.map(({type,value})=>[type,value]));
  return values.year+"-"+values.month+"-"+values.day;
}
export function refreshStreak(root=document, now=new Date()) {
  for (const el of root.querySelectorAll("[data-streak-start]")) {
    const count=countCalendarDays(el.dataset.streakStart,localDate(now,el.dataset.streakTimezone));
    el.querySelector("[data-streak-count]").textContent=String(count);
  }
}
