// Generates public/sitemap.xml and the Sitemap line in public/robots.txt from SITE.url in src/config/site.js
// Run: node scripts/generate-sitemap.js   (run again after changing the domain or adding pages)
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const config = fs.readFileSync(path.join(root, "src/config/site.js"), "utf8");
const url = (config.match(/url:\s*"([^"]+)"/) || [])[1].replace(/\/$/, "");
const treatments = ["cardiac", "orthopaedics", "oncology", "fertility", "transplant", "neuro", "cosmetic", "dental"];
const pages = ["/", "/treatments", ...treatments.map((t) => `/treatments/${t}`), "/hospitals", "/doctors", "/costs", "/how-it-works", "/about", "/contact", "/privacy", "/terms"];
const en = (p) => `${url}${p === "/" ? "/" : p}`;
const ar = (p) => `${url}${p === "/" ? "/ar" : `/ar${p}`}`;
const alt = (p) =>
  `<xhtml:link rel="alternate" hreflang="en" href="${en(p)}"/><xhtml:link rel="alternate" hreflang="ar" href="${ar(p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en(p)}"/>`;
const today = new Date().toISOString().slice(0, 10);
const entries = pages.flatMap((p) => [en(p), ar(p)].map((loc) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod>${alt(p)}</url>`));
fs.writeFileSync(
  path.join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`
);
const robotsPath = path.join(root, "public/robots.txt");
const robots = fs.readFileSync(robotsPath, "utf8").replace(/\n?Sitemap:.*\n?/g, "\n").trimEnd();
fs.writeFileSync(robotsPath, `${robots}\n\nSitemap: ${url}/sitemap.xml\n`);
console.log(`sitemap.xml written for ${url} (${entries.length} URLs)`);
