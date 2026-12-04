import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { siteMetadata } from "../src/siteMetadata.js";
import { getWebsitesCopy } from "../src/data/websitesCopy.js";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");
const distDir = path.resolve(projectRoot, "dist");
const serverEntry = path.resolve(distDir, "server/entry-server.js");
const indexHtmlPath = path.resolve(distDir, "index.html");

const websiteLocales = [
  { lang: "en", htmlLang: "en", path: "/websites" },
  { lang: "es", htmlLang: "es", path: "/es/websites" },
  { lang: "pt", htmlLang: "pt", path: "/pt/websites" },
];

function hreflangTags() {
  const links = websiteLocales
    .map(
      (locale) =>
        `    <link rel="alternate" hreflang="${locale.lang}" href="${siteMetadata.siteUrl}${locale.path}" />`,
    )
    .join("\n");
  return `${links}\n    <link rel="alternate" hreflang="x-default" href="${siteMetadata.siteUrl}/websites" />`;
}

function metaTagsFor({ title, description, canonical, alternates = "" }) {
  return `
    <link rel="canonical" href="${canonical}" />
    ${alternates}
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${siteMetadata.ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${siteMetadata.ogImage}" />`;
}

await build({
  root: projectRoot,
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

process.env.PORTFOLIO_SSR = "1";
await build({
  root: projectRoot,
  build: {
    ssr: "src/entry-server.jsx",
    outDir: "dist/server",
    emptyOutDir: false,
  },
});
delete process.env.PORTFOLIO_SSR;

const [{ render }, template] = await Promise.all([
  import(pathToFileURL(serverEntry).href),
  fs.readFile(indexHtmlPath, "utf8"),
]);

const homeHtml = template
  .replace("<!--app-head-->", metaTagsFor({
    title: siteMetadata.title,
    description: siteMetadata.description,
    canonical: siteMetadata.siteUrl,
  }))
  .replace("<!--app-html-->", render("/"));

await fs.writeFile(indexHtmlPath, homeHtml);

const privacyDir = path.resolve(distDir, "privacy");
await fs.mkdir(privacyDir, { recursive: true });
const privacyHtml = template
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Privacy notice | Alejandro Curiel</title>")
  .replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="What this website does with messages you send." />`,
  )
  .replace("<!--app-head-->", metaTagsFor({
    title: "Privacy notice | Alejandro Curiel",
    description: "What this website does with messages you send.",
    canonical: `${siteMetadata.siteUrl}/privacy`,
  }))
  .replace("<!--app-html-->", render("/privacy"));
await fs.writeFile(path.resolve(privacyDir, "index.html"), privacyHtml);

const alternates = hreflangTags();

for (const locale of websiteLocales) {
  const page = getWebsitesCopy(locale.lang);
  const websitesDir = path.resolve(distDir, locale.path.slice(1));
  await fs.mkdir(websitesDir, { recursive: true });
  const websitesHtml = template
    .replace("<html lang=\"en\">", `<html lang="${locale.htmlLang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${page.seoTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${page.seoDescription}" />`,
    )
    .replace("<!--app-head-->", metaTagsFor({
      title: page.seoTitle,
      description: page.seoDescription,
      canonical: `${siteMetadata.siteUrl}${locale.path}`,
      alternates,
    }))
    .replace("<!--app-html-->", render(locale.path));
  await fs.writeFile(path.resolve(websitesDir, "index.html"), websitesHtml);
}
