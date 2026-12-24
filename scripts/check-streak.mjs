import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderPortfolio } from "../assets/content.mjs";
import { countCalendarDays, localDate, refreshStreak } from "../assets/streak.mjs";

const start = "2026-03-31";
const zone = "Asia/Shanghai";
assert.equal(countCalendarDays(start, start), 1);
assert.equal(countCalendarDays(start, "2026-03-30"), 0);
assert.equal(countCalendarDays(start, "2026-12-22"), 267);
assert.equal(countCalendarDays(start, "2026-12-24"), 269);
assert.equal(localDate(new Date("2026-12-24T15:59:59.999Z"), zone), "2026-12-24");
assert.equal(localDate(new Date("2026-12-24T16:00:00Z"), zone), "2026-12-25");

const site = JSON.parse(await readFile(new URL("../data/site.json", import.meta.url), "utf8"));
const daily = site.profile.dailyVideos;
for (const lang of ["en", "zh"]) {
  const page = renderPortfolio(site, lang);
  assert.ok(page.includes(`data-streak-as-of="${daily.throughDate}"`));
  assert.ok(page.includes(`data-streak-base="${daily.throughCount}"`));
  assert.ok(page.includes(`data-streak-timezone="${daily.timeZone}"`));
  assert.ok(page.includes(`<strong data-streak-count>${daily.throughCount}</strong>`));
}

const label = { textContent: "" };
const card = {
  dataset: { streakAsOf: "2026-12-24", streakBase: "267", streakTimezone: zone },
  querySelector: () => label
};
const root = { querySelectorAll: () => [card] };
function checkRefresh(instant, expected) {
  refreshStreak(root, new Date(instant));
  assert.equal(label.textContent, String(expected));
}

checkRefresh("2026-12-23T15:59:59.999Z", 266);
checkRefresh("2026-12-23T16:00:00Z", 267);
checkRefresh("2026-12-24T15:59:59.999Z", 267);
checkRefresh("2026-12-24T16:00:00Z", 268);
checkRefresh("2026-12-24T16:00:00Z", 268);

// A cached page from before the count correction may still specify its start date.
card.dataset = { streakStart: start, streakTimezone: zone };
checkRefresh("2026-12-22T16:00:00Z", 268);
console.log("Daily publishing counter checks passed.");
