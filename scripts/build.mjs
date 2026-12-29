import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { generate } from "../.ssr/render.js";
const load = (k) => JSON.parse(readFileSync("public/data/" + k + ".json"));
const template = readFileSync("dist/index.html", "utf8");
const origin = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:4173")
).replace(/\/$/, "");
const urls = [];
generate(load, (path, html, j) => {
  const file = "dist" + (path === "/" ? "/index" : path) + ".html",
    url = origin + path;
  mkdirSync(dirname(file), { recursive: true });
  const title =
    (j?.title ||
      path
        .slice(1)
        .replaceAll("/", " ")
        .replace(/^./, (x) => x.toUpperCase()) ||
      "Find your next opportunity") + " | OpportunityHub";
  const desc =
    "Fictional demonstration listings for scraping practice. " +
    (j?.description || "Explore jobs and internships in India and worldwide.");
  const meta = `<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">`;
  const json = j
    ? '<meta name="robots" content="noindex"><script type="application/ld+json">' +
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: j.title,
        description: desc,
        datePosted: j.published_at,
        validThrough: j.application_deadline,
        hiringOrganization: { "@type": "Organization", name: j.company.name },
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: j.city,
            addressCountry: j.country,
          },
        },
        url,
      }) +
      "</script>"
    : "";
  writeFileSync(
    file,
    template
      .replace("<!--seo-->", () => meta + json)
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + html + "</div>",
      ),
  );
  if (!j && !["/demo", "/saved"].includes(path)) urls.push(url);
});
writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((x) => "<url><loc>" + x + "</loc></url>").join("") +
    "</urlset>",
);
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml",
);
