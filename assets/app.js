import { refreshStreak } from "./streak.mjs";

const content = document.querySelector("#site-content");
const menu = document.querySelector(".mobile-nav");
const film = document.querySelector("#film");
const video = film.querySelector("video");
const lang = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
let filmTrigger, activeSection = "about";
const sections = ["about","experience","education","work","connect"];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let intersectionObserver;

function setActive(id) {
  activeSection=id;
  for(const a of document.querySelectorAll(".topbar nav a")) {
    if(a.hash==="#"+id) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
function updateActive(){
  const top=document.querySelector(".topbar").getBoundingClientRect().bottom+40;
  let found="about", largest=-Infinity;
  for(const id of sections){
    const section=document.getElementById(id);
    if(!section)continue;
    const rect=section.getBoundingClientRect();
    if(rect.top<=top && rect.bottom>top && rect.top>=largest){
      if(rect.top===largest && activeSection===found)continue;
      largest=rect.top;found=id;
    }
  }
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-12)found="connect";
  setActive(found);
}
let pending=false;
function onScroll(){
  if(!pending){pending=true;requestAnimationFrame(()=>{updateActive();pending=false;});}
}
function setupReveals(){
  intersectionObserver?.disconnect();
  if(reduceMotion.matches||!("IntersectionObserver" in window))return;
  intersectionObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("revealed");intersectionObserver.unobserve(entry.target);}
  },{threshold:0.07});
  for(const el of content.querySelectorAll(".section-reveal")){
    // Only hide below-fold elements. No JS and reduced motion remain fully visible.
    if(el.getBoundingClientRect().top>innerHeight+40){el.classList.add("will-reveal");intersectionObserver.observe(el);}
  }
}

function revealWork(hash, scroll=false){
  let id;
  try { id=decodeURIComponent((hash||"").slice(1)); } catch {return;}
  const target=id&&document.getElementById(id),group=target&&target.closest(".work-group");
  if(!group||group.open)return;
  group.open=true;
  if(scroll)target.scrollIntoView({block:"start",behavior:"instant"});
}
async function refreshContent(){
  try{
    const response=await fetch("data/site.json",{cache:"no-cache"});
    if(!response.ok)return;
    const source=await response.text();
    if(globalThis.crypto?.subtle){
      const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(source));
      const fingerprint=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
      if(content.dataset.source===fingerprint)return;
    }
    const data=JSON.parse(source);
    const {renderPortfolio}=await import("./content.mjs");
    const opened=[...content.querySelectorAll(".work-group[open]")].map(group=>group.id);
    content.innerHTML=renderPortfolio(data,lang);
    refreshStreak(content);
    for(const id of opened){const group=document.getElementById(id);if(group)group.open=true;}
    revealWork(location.hash,true);setupReveals();updateActive();
  }catch(error){console.warn("Could not refresh the portfolio data.",error);}
}

document.addEventListener("click",event=>{
  if(menu.open&&(event.target.closest("nav a")||!menu.contains(event.target)))menu.open=false;
  if(event.defaultPrevented||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey||event.button!==0)return;
  const language=event.target.closest("a[data-lang]");
  if(language){
    event.preventDefault();
    const next=language.dataset.lang;
    try{localStorage.setItem("tengfeima.language",next);}catch{}
    if(next===lang)return;
    const dest=new URL(language.href);
    dest.hash=location.hash|| (activeSection==="about"?"":"#"+activeSection);
    location.assign(dest);
    return;
  }
  const internalLink=event.target.closest('a[href^="#"]');
  if(internalLink){revealWork(internalLink.hash);if(sections.includes(internalLink.hash.slice(1)))setActive(internalLink.hash.slice(1));}
  const trigger=event.target.closest("a[data-film]");
  if(!trigger||typeof film.showModal!=="function")return;
  event.preventDefault();
  filmTrigger=trigger;
  const {title,credit,project,poster}=trigger.dataset;
  document.querySelector("#film-title").textContent=title;
  document.querySelector("#film-credit").textContent=credit;
  document.querySelector("#film-project").href=project;
  video.setAttribute("aria-label",trigger.getAttribute("aria-label"));
  video.poster=poster;
  video.src=trigger.href;
  film.showModal();video.play().catch(()=>{});
});
window.addEventListener("hashchange",()=>revealWork(location.hash,true));
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll,{passive:true});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus();}
});
film.addEventListener("click",event=>{
  if(event.target!==film)return;
  const r=film.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)film.close();
});
film.addEventListener("close",()=>{
  video.pause();video.removeAttribute("src");video.load();filmTrigger?.focus({preventScroll:true});
});
revealWork(location.hash,true);setupReveals();updateActive();refreshStreak(content);refreshContent();
window.addEventListener("pageshow",()=>refreshStreak(content));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshStreak(content);});
setInterval(()=>refreshStreak(content),60_000);
