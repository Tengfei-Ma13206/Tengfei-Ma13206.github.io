# Tengfei Ma · Personal Website

The source for [tengfeima.com](https://tengfeima.com/), served by GitHub Pages.

## How to customize

1. Edit `data/site.json` for experience, education, highlights, publications, videos, side projects and contact details. Chinese translations use the same fields with a `Zh` suffix; URLs and dates remain in the same entry.
2. Use a publication’s `id` in an experience entry to link that internship to its paper.
3. Run `node scripts/prerender.mjs` to regenerate both `index.html` (English) and `zh.html` (Simplified Chinese), then commit the data, templates and both HTML pages together. The browser also reads the JSON so data-only edits still appear.
4. To check both published pages and the language rules, run `node scripts/prerender.mjs --check` and `node scripts/check-language.mjs` plus `node scripts/check-streak.mjs`.

## Language selection

The root page chooses the visitor’s saved language, or the primary browser language on a first visit (Chinese locales use Simplified Chinese; all other languages use English). A small timezone fallback applies only if the browser provides no language; there is no geolocation or IP lookup. The EN / 中文 control stores an explicit preference, and both languages are rendered as static HTML. Explicit `?lang=en` and `?lang=zh` links override the language for that visit without changing the remembered choice. Only a manual switch changes the saved preference.

March 31, 2026 is the date Tengfei started sharing videos on Bilibili. In `profile.dailyVideos`, `throughCount` records the streak on `throughDate`. Both language pages display this count before JavaScript loads. The browser adds one per calendar day at midnight in Asia/Shanghai. Update the date and count together when reconciling the tally with publishing records.

## GitHub Pages deployment

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Set the source to **Deploy from a branch**.
4. Choose your main branch and the repository root (`/`).
5. Save, then wait for GitHub Pages to publish the site.

## Sources

The [PrimeSim](https://qyrotech.github.io/PrimeSim-website/) team provides the three-view model rollout. The [PRIME W0](https://lucasjinreal.github.io/PRIME-W0/) team provides the real-robot cloth-folding footage. The page uses short local excerpts and stills from these demonstrations.

The institution marks come from [TensorWorld](https://www.tensorworld.com/), [PrimeBot](https://www.primebot.com/), [Lumos Robotics](https://www.lumosbot.tech/), [SenseTime](https://www.sensetime.com/), [MiniMax](https://www.minimax.io/), [Lalamove](https://www.lalamove.com/), [CUHK](https://www.cuhk.edu.hk/) and [CUHK-Shenzhen](https://www.cuhk.edu.cn/). Inter is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).
