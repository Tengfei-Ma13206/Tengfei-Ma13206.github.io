// Explicit visit override > saved manual preference > browser locale > timezone fallback > English.
(() => {
  const key = "tengfeima.language";
  const current = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
  const url = new URL(location.href);
  const choice = url.searchParams.get("lang");
  let preferred;
  try { preferred = localStorage.getItem(key); } catch { /* optional storage */ }
  let target = current;
  if (choice === "en" || choice === "zh") {
    target = choice;
    // An incoming shared URL is a one-visit override, not a manual preference.
  } else if (current === "en") {
    const locale = navigator.languages?.[0] || navigator.language;
    if (preferred === "en" || preferred === "zh") target = preferred;
    else if (locale) target = /^zh(?:-|$)/i.test(locale) ? "zh" : "en";
    else {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      target = /^(Asia\/(Shanghai|Chongqing|Harbin|Hong_Kong|Macau|Taipei))$/.test(zone || "") ? "zh" : "en";
    }
  }
  if (target !== current) {
    const destination = new URL(target === "zh" ? "./zh.html" : "./index.html", location.href);
    destination.search = url.search;
    destination.hash = url.hash;
    location.replace(destination);
  }
})();
