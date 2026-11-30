const LOCALES = {
  "/websites": "en",
  "/es/websites": "es",
  "/pt/websites": "pt",
};

export function parseWebsitesRoute(pathname) {
  const clean = (pathname || "/").split("?")[0].split("#")[0];
  const path = clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean || "/";
  const lang = LOCALES[path] ?? null;
  return { path, isWebsites: lang != null, lang };
}

export function websitesPathFor(lang) {
  if (lang === "es") return "/es/websites";
  if (lang === "pt") return "/pt/websites";
  return "/websites";
}
