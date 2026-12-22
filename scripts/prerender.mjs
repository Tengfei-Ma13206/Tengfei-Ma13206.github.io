import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { renderPortfolio, renderChrome, renderFilm } from "../assets/content.mjs";

const source = await readFile(new URL("../data/site.json", import.meta.url), "utf8");
const data = JSON.parse(source);
const signature = createHash("sha256").update(source).digest("hex");
const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const checks = process.argv.includes("--check");

for (const lang of ["en","zh"]) {
  const zh = lang === "zh", file = zh ? "zh.html" : "index.html";
  const page = new URL("../"+file, import.meta.url);
  const canonical = "https://tengfeima.com/"+(zh?"zh.html":"");
  const description = zh ? "马腾飞的个人主页：TensorWorld 机器学习工程师、香港中文大学人工智能硕士，关注具身智能与世界模型。" : "Tengfei Ma — machine learning engineer at TensorWorld and AI master's student at CUHK. Research in world models and physical intelligence.";
  const html = `<!doctype html>
<html lang="${zh?"zh-Hans":"en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f9f9f7">
  <title>${escape(data.site.title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="https://tengfeima.com/">
  <link rel="alternate" hreflang="zh-Hans" href="https://tengfeima.com/zh.html">
  <link rel="alternate" hreflang="x-default" href="https://tengfeima.com/">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${escape(data.site.title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://tengfeima.com/assets/portrait.jpeg">
  <meta property="og:image:alt" content="Tengfei Ma">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="assets/portrait.jpeg" type="image/jpeg">
  <script src="assets/language.js"></script>
  <link rel="preload" as="font" type="font/woff2" href="assets/fonts/inter-latin.woff2" crossorigin>
  <link rel="stylesheet" href="assets/styles.css">
</head>
<body id="top">
  ${renderChrome(data,lang)}
  <!-- portfolio:start -->
  <div id="site-content" data-source="${signature}">
    ${renderPortfolio(data,lang)}
  </div>
  <!-- portfolio:end -->
  ${renderFilm(lang)}
  <script type="module" src="assets/app.js"></script>
</body>
</html>
`.replace(/^[ \t]+$/gm,"");
  if(checks){
    const current=await readFile(page,"utf8").catch(()=>null);
    if(current!==html)throw new Error("Refresh "+file+" with node scripts/prerender.mjs");
  }else await writeFile(page,html);
}
