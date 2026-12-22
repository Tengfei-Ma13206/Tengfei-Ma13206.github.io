import { countCalendarDays } from "./streak.mjs";

function html(value = "") {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

const words = {
  en: { about:"About", experience:"Experience", education:"Education", work:"Selected work", contact:"Contact",
    getInTouch:"Get in touch", bilibili:"My Bilibili", menu:"Menu", skip:"Skip to content", current:"Current",
    featured:"Highlights", papers:"Publications", walkthroughs:"Paper walkthroughs", products:"Side projects",
    paper:"paper", video:"video", project:"project", watch:"Watch demo", projectPage:"Project page", code:"Code", weights:"Weights",
    openApp:"Open app", sourceCode:"Source code", scholar:"Google Scholar", report:"Technical report",
    research:"Research & work", chinese:"Chinese platforms", other:"Other channels", wechat:"WeChat ID",
    top:"Back to top", demonstration:"Demonstration", close:"Close", fullProject:"Full project",
    preprint:"Preprint", language:"Language", website:"Official website", open:"Open", role:"Machine Learning Engineer"
  },
  zh: { about:"关于我", experience:"工作经历", education:"教育背景", work:"代表作品", contact:"联系方式",
    getInTouch:"联系我", bilibili:"我的 B 站", menu:"菜单", skip:"跳转到正文", current:"在职",
    featured:"近期作品", papers:"学术论文", walkthroughs:"论文解读", products:"个人项目",
    paper:"篇论文", video:"个视频", project:"个项目", watch:"观看演示", projectPage:"项目主页", code:"代码", weights:"模型权重",
    openApp:"打开应用", sourceCode:"源代码", scholar:"Google 学术", report:"技术报告",
    research:"研究与工作", chinese:"中文平台", other:"其他平台", wechat:"微信号",
    top:"返回顶部", demonstration:"演示", close:"关闭", fullProject:"完整项目",
    preprint:"预印本", language:"语言", website:"官方网站", open:"打开", role:"机器学习工程师"
  }
};
export const locale = lang => words[lang] || words.en;
const field = (obj, key, lang) => lang === "zh" && obj[key+"Zh"] != null ? obj[key+"Zh"] : obj[key];

const arrow = '<svg class="icon-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const play = '<svg class="icon-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5 13 8l-8 4.5Z" fill="currentColor"/></svg>';
function link(label, url, extra = "", icon = "") {
  return url ? `<a href="${html(url)}" target="_blank" rel="noopener noreferrer" ${extra}>${html(label)}${icon}</a>` : "";
}
function authors(value, name) {
  const list = Array.isArray(value) ? value : (value || "").split(/,\s*/);
  return list.map(person => person === name || person === "T Ma"
    ? `<strong>${html(name)}</strong>` : html(person)).join(", ");
}
const navKeys = [["about","about"],["experience","experience"],["education","education"],["work","work"],["connect","contact"]];
export function renderChrome(data, lang) {
  const w=locale(lang);
  const nav=navKeys.map(([id,key])=>`<a href="#${id}">${w[key]}</a>`).join("");
  return `<a class="skip" href="#main">${w.skip}</a>
    <header class="topbar"><div class="topbar-inner wrap">
      <a class="wordmark" href="#top" aria-label="${html(data.site.name)}">tengfeima<span class="wordmark-dot">.</span>com</a>
      <nav class="desktop-nav" aria-label="${w.menu}">${nav}</nav>
      <div class="nav-actions"><div class="language-switch" role="group" aria-label="${w.language}">
        <a href="./index.html?lang=en" data-lang="en" hreflang="en" lang="en" ${lang==="en"?'aria-current="page"':""}>EN</a>
        <a href="./zh.html?lang=zh" data-lang="zh" hreflang="zh-Hans" lang="zh-Hans" ${lang==="zh"?'aria-current="page"':""}>中文</a>
      </div>
      <details class="mobile-nav"><summary>${w.menu}</summary><nav aria-label="${w.menu}">${nav}</nav></details></div>
    </div></header>`;
}

function renderHero({ site, profile }, lang) {
  const w=locale(lang);
  const bilibili=profile.socialProfiles.find(channel=>channel.label==="Bilibili");
  const primaryName=lang==="zh"?site.chineseName:site.name, secondaryName=lang==="zh"?site.name:site.chineseName;
  const daily=profile.dailyVideos;
  const days=daily?countCalendarDays(daily.startDate,daily.throughDate):0;
  return `<section class="hero wrap" id="about" aria-labelledby="name">
    <div class="hero-heading"><span class="native-name" lang="${lang==="zh"?"en":"zh-Hans"}">${html(secondaryName)}</span>
      <h1 id="name">${html(primaryName)}</h1></div>
    <div class="portrait"><img src="${html(site.avatar)}" width="1279" height="1627" alt="${html(primaryName)}" fetchpriority="high"></div>
    <div class="hero-copy">
      <div class="hero-perspective"><span class="perspective-prefix">${html(field(profile,"headlinePrefix",lang))}</span><p class="hero-statement">${html(field(profile,"headline",lang))}</p></div>
      <p class="hero-intro">${html(field(profile,"summary",lang))}</p>
      ${daily?`<a class="streak-card" href="${html(bilibili?.url)}" target="_blank" rel="noopener noreferrer" data-streak-start="${html(daily.startDate)}" data-streak-timezone="${html(daily.timeZone)}">
        <strong data-streak-count>${days}</strong><span class="streak-copy"><b>${lang==="zh"?"天连续更新":"consecutive days"}</b><small>${lang==="zh"?"B 站每日技术视频":"Daily technical videos on Bilibili"}</small></span><span class="streak-arrow">${arrow}</span>
      </a>`:""}
      <div class="now-line"><span class="status-dot"></span>${html(w.role)} <span class="now-separator">·</span> ${link("TensorWorld","https://www.tensorworld.com/")}</div>
      <p class="bio">${html(field(profile,"biography",lang))}</p>
      <p class="collaboration-note">${html(field(profile,"contactNote",lang))}</p>
    </div>
    <div class="hero-actions"><a class="contact-button" href="#connect">${w.getInTouch} ${arrow}</a>
      ${link(w.bilibili,bilibili?.url,'class="text-link"')}</div>
  </section>`;
}

function renderTimeline(entries, data, lang) {
  const w=locale(lang);
  const works=[...data.publications.items,...(data.featured||[])];
  return `<ul class="timeline">${entries.map(item=>{
    const paper=item.publication&&works.find(p=>p.id===item.publication);
    let description=html(field(item,"description",lang));
    if(paper){
      const title=html(paper.shortTitle||paper.name||paper.title);
      const publicationLink=`<a href="#${html(paper.id)}">${title}</a>`;
      description=description.includes(title)?description.replace(title,()=>publicationLink):`${description} ${publicationLink}`.trim();
    }
    const org=field(item,"company",lang)||field(item,"school",lang);
    const alternate=lang==="en"?item.localName:((item.company&&item.companyZh&&item.company!==item.companyZh)?item.company:"");
    const logo=item.logo?`<img src="${html(item.logo)}" width="44" height="44" loading="lazy" alt="">`:"";
    const nameMarkup=`${html(org)}${alternate?` <span class="local-name" lang="${lang==="en"?"zh-Hans":"en"}">${html(alternate)}</span>`:""}`;
    const orgName=item.url?`<a class="org-link" href="${html(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${html(org)} · ${w.website}">${nameMarkup}<span class="ext-arrow">${arrow}</span></a>`:nameMarkup;
    return `<li class="${item.current?"current-role":""}">
      ${item.url&&logo?`<a class="org-mark" href="${html(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${html(org)} · ${w.website}" tabindex="-1">${logo}</a>`:`<div class="org-mark">${logo}</div>`}
      <div class="timeline-copy"><h3>${orgName}</h3>
        <p class="role">${html(field(item,"title",lang))}${item.location?`<span class="place"> · ${html(field(item,"location",lang))}</span>`:""}</p>
        <span class="date">${html(field(item,"period",lang))}${item.current?`<span class="current-pill">${w.current}</span>`:""}</span>
        ${description?`<p class="role-note">${description}${(item.links||[]).map(l=>` <span class="experience-resource">${link(field(l,"label",lang),l.url,"",arrow)}</span>`).join("")}</p>`:""}
      </div></li>`;
  }).join("\n")}</ul>`;
}

function renderBackground(data,lang) {
  const w=locale(lang);
  return `<div class="background wrap">
    <section class="section-reveal" id="experience" aria-labelledby="experience-title"><h2 id="experience-title">${w.experience}</h2>
      ${renderTimeline(data.profile.experience||[],data,lang)}</section>
    <section class="education section-reveal" id="education" aria-labelledby="education-title"><h2 id="education-title">${w.education}</h2>
      ${renderTimeline(data.profile.education||[],data,lang)}</section>
  </div>`;
}
function demoLink(paper,lang,extra="") {
  const w=locale(lang);
  if(!paper.video)return "";
  return `<a href="${html(paper.video)}" data-film data-title="${html(paper.shortTitle)}" data-credit="${html(paper.credit)}"
    data-project="${html(paper.projectUrl)}" data-poster="${html(paper.poster)}" aria-label="${w.watch} ${html(paper.shortTitle)} · ${html(field(paper,"mediaLabel",lang))}" ${extra}>${w.watch} ${play}</a>`;
}
function renderFeatured(data,lang) {
  const w=locale(lang);
  return `<div class="featured-grid">${(data.featured||[]).map(item=>{
    const paper=item.paper && data.publications.items.find(p=>p.id===item.paper);
    return `<article class="feature-card ${item.art==="orbit"?"orbit-card":""}"${item.id?` id="${html(item.id)}"`:""}>
      ${item.art==="orbit"?`<a class="feature-media orbit-art" href="${html(field(item,"url",lang))}" target="_blank" rel="noopener noreferrer" aria-label="TensorOrbit · ${w.report}"><span class="orbit-rings" aria-hidden="true"></span><img src="assets/logos/tensorworld.svg" alt="" width="33" height="37"><span>TensorOrbit<span class="orbit-version"> v1.0</span></span></a>`:
        paper?`<a class="feature-media" href="#${html(paper.id)}"><img src="${html(paper.poster)}" alt="${html(field(paper,"mediaLabel",lang))}" width="480" height="270" loading="lazy"><span class="media-arrow" aria-hidden="true">${arrow}</span></a>`:""}
      <div class="feature-content"><div class="feature-meta">${html(item.company)}${item.tag?` · <span>${html(field(item,"tag",lang))}</span>`:""}</div>
      <h3>${html(item.name)}</h3><p>${html(field(item,"description",lang))}</p>
      <div class="resource-links">${paper?demoLink(paper,lang)+`<a href="#${html(paper.id)}">${lang==="zh"?"论文":"Paper"} ${arrow}</a>`:link(field(item,"label",lang),field(item,"url",lang),'class="report-link"',arrow)}</div>
      </div></article>`;
  }).join("")}</div>`;
}
function renderPapers(items,name,scholarUrl,lang) {
  const w=locale(lang);
  return `<ul class="work-items">${items.map(p=>`<li${p.id?` id="${html(p.id)}"`:""}>
    <div class="item-meta">${[p.year,p.venue,p.type==="Preprint"?w.preprint:p.type].filter(Boolean).map(html).join(" · ")}</div>
    <h3>${link(field(p,"title",lang),p.url)}</h3>
    ${lang==="zh"&&p.titleZh?`<p class="original-title" lang="en">${html(p.title)}</p>`:""}
    <p class="byline">${authors(p.authors,name)}</p>
    ${p.abstract?`<p class="item-note">${html(field(p,"abstract",lang))}</p>`:""}
    ${p.video||p.projectUrl||p.codeUrl||p.weightsUrl?`<div class="resource-links">${demoLink(p,lang)}${link(w.projectPage,p.projectUrl)}${link(w.code,p.codeUrl)}${link(w.weights,p.weightsUrl)}</div>`:""}
    </li>`).join("\n")}</ul>${link(w.scholar,scholarUrl,'class="group-link"')}`;
}
function renderVideos(videos,channels,lang) {
  const channel=channels.find(p=>p.label==="Bilibili");
  return `<ul class="work-items">${videos.map(v=>`<li><h3>${link(field(v,"title",lang),v.url)}</h3><span class="item-meta" lang="zh-Hans">${html(v.chineseTitle)}</span><p class="item-note">${html(field(v,"description",lang))}</p></li>`).join("")}</ul>${link("马腾飞每天更新 · Bilibili",channel?.url,'class="group-link" lang="zh-Hans"')}`;
}
function renderProjects(products,lang) {
  const w=locale(lang);
  return `<ul class="work-items">${products.map(p=>`<li><h3>${html(field(p,"name",lang))}</h3>
      <p class="item-note">${html(field(p,"description",lang))}</p><div class="resource-links">${link(w.openApp,p.url)}${link(w.sourceCode,p.repo)}${(p.links||[]).map(l=>link(field(l,"label",lang),l.url)).join("")}</div></li>`).join("")}</ul>`;
}
function workGroup(id,title,count,noun,body,lang) {
  return `<details class="work-group" id="${id}" name="work-groups">
    <summary><span>${title}</span><span class="work-count">${count}${ " " }${noun}${lang==="en"&&count!==1?"s":""}</span><span class="disclosure-mark" aria-hidden="true"></span></summary>
    <div class="work-body">${body}</div></details>`;
}
function renderWork(data,lang) {
  const w=locale(lang),{publications,site,profile,videos=[],products=[]}=data,papers=publications.items||[];
  return `<section class="work wrap section-reveal" id="work" aria-labelledby="work-title"><h2 id="work-title">${w.work}</h2>
    <div class="work-index">
      ${renderFeatured(data,lang)}
      ${workGroup("publications",w.papers,papers.length,w.paper,renderPapers(papers,site.name,publications.scholarProfileUrl,lang),lang)}
      ${workGroup("videos",w.walkthroughs,videos.length,w.video,renderVideos(videos,profile.socialProfiles,lang),lang)}
      ${workGroup("products",w.products,products.length,w.project,renderProjects(products,lang),lang)}
    </div></section>`;
}
function renderFooter({profile,site},lang) {
  const w=locale(lang),channels=profile.socialProfiles||[],groups=["Research & work","Chinese platforms","Other channels"],groupLabels=[w.research,w.chinese,w.other];
  return `<footer class="contact" id="connect" aria-labelledby="connect-title"><div class="wrap">
    <div class="contact-top"><div><h2 id="connect-title">${w.getInTouch}</h2><p>${html(field(profile,"contactNote",lang))}</p></div>
    <div class="contact-address"><a href="mailto:${html(profile.email)}">${html(profile.email)}</a>
      ${profile.wechat?.id?`<div class="wechat"><span>${w.wechat} · <bdi>${html(profile.wechat.id)}</bdi></span><small>${html(lang==="zh"?profile.wechat.requestNote:profile.wechat.requestNoteEn)}</small></div>`:""}
      <span>ENS · ${html(profile.ens)}</span></div></div>
    <p class="alias">${html(field(profile,"platformAliasNote",lang))}</p><div class="channel-grid">${groups.map((group,i)=>`<div><h3>${groupLabels[i]}</h3>
      <ul>${channels.filter(p=>p.group===group).map(p=>`<li>${p.url?link(field(p,"label",lang),p.url):`<span>${html(field(p,"label",lang))}</span><small lang="zh-Hans">${html(p.handle)}</small>`}</li>`).join("")}</ul></div>`).join("\n")}</div>
    <div class="colophon"><a href="#top">${html(site.domain)}</a><a href="#top">${w.top} ↑</a></div>
  </div></footer>`;
}
export function renderPortfolio(data,lang="en") {
  return `<main id="main" tabindex="-1">
    ${renderHero(data,lang)}
    ${renderBackground(data,lang)}
    ${renderWork(data,lang)}
  </main>
  ${renderFooter(data,lang)}`;
}
export function renderFilm(lang) {
  const w=locale(lang);
  return `<dialog class="film" id="film" aria-labelledby="film-title">
    <div class="film-head"><h2 id="film-title">${w.demonstration}</h2><form method="dialog"><button class="film-close" autofocus>${w.close}</button></form></div>
    <video controls playsinline preload="none" aria-label="${w.demonstration}"></video>
    <div class="film-foot"><span id="film-credit"></span><a id="film-project" target="_blank" rel="noopener noreferrer">${w.fullProject}</a></div>
  </dialog>`;
}
