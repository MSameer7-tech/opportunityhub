# OpportunityHub

A static React and TypeScript teaching site. Every employer and opening is fictional. Apply Now follows the dataset's local /demo link. No submissions, user accounts, database, API server or external services are involved.

## Local development

Use Node 24 and npm. From this directory run

```sh
npm install
npm run dev
```

For Requests and BeautifulSoup, use the production build. Vite development mode serves the client shell.

```sh
npm run build
npm run preview
```

Open http://localhost:4173 and visit /developers for examples. Preview serves the generated HTML files at extensionless paths. Keep the preview running for tests.

## Architecture

- scripts/data.mjs generates the committed public/data files and samples. Run `node scripts/data.mjs` to replace them. Dates and amounts are fixed teaching examples.
- src/data.ts holds Zod schemas and presentation helpers. The browser fetches opportunities.json once. The build validates all six datasets and checks the two subsets.
- src/App.tsx contains navigation, home, reusable cards, bookmarks, details and the application notice. Theme and bookmarks persist in localStorage on the current browser.
- src/Explorer.tsx handles URL search, filters, sorting and pagination. Salary comparisons use illustrative monthly USD equivalents at the top of each range. See the filter panel for rates.
- src/Docs.tsx and public/scraper.py provide the tutorials and download. src/style.css combines Tailwind and component styles. Inter and public/summit.svg are served locally.
- src/render.tsx and scripts/build.mjs use React Router's static router and React DOM at build time only. src/main.tsx hydrates static pages and handles query URLs. The deployable directory is dist. The .ssr build helper stays local.

## Scraping and testing

Run in another terminal with the preview at port 4173. Browser tests use installed Google Chrome and Playwright. Python needs version 3.10 or newer.

```sh
npm test
python3 -m venv .venv
.venv/bin/python -m pip install requests beautifulsoup4
.venv/bin/python scripts/check.py
.venv/bin/python public/scraper.py http://localhost:4173
```

The last command writes the first page of internship roles, stipends and locations to internships.csv in the working directory. Supply the deployed origin as the argument to scrape a deployment. The check script verifies six files, pagination, card selectors and all detail pages.

```python
import requests
from bs4 import BeautifulSoup

base = "http://localhost:4173"
response = requests.get(base + "/data/opportunities.json", timeout=15)
response.raise_for_status()
remote = [j for j in response.json() if j["work_mode"] == "remote"]
print(len(remote))

response = requests.get(base + "/internships", timeout=15)
response.raise_for_status()
for card in BeautifulSoup(response.text, "html.parser").select("article.opportunity-card"):
    role = card.select_one(".role").get_text(strip=True)
    stipend = card.select_one(".stipend").get_text(strip=True)
    location = card.select_one(".location").get_text(strip=True)
    print(role, stipend, location, sep=" | ")
```

The public files are /data/{opportunities,internships,jobs,companies,categories,skills}.json. Use /opportunities for page one and /opportunities/page/2 onward for subsequent pages. Follow a.opportunity-link for the static detail HTML. The same convention works on /jobs and /internships. Browser query parameters such as ?work_mode=remote are client-side only. Filter downloaded JSON locally for equivalent results. /saved depends on browser storage.

## Vercel

Import the project directory as a Vite project, use npm install, npm run build and output directory dist. Keep vercel.json for clean URLs and avoid catch-all rewrites. No functions or secrets are needed. Canonicals and the sitemap use VERCEL_PROJECT_PRODUCTION_URL when available. For a custom domain set the optional public SITE_URL to the HTTPS origin before building. Local builds default to http://localhost:4173.

After deployment, open /developers and refresh a nested opportunity link. Run public/scraper.py against the deployment URL. Fictional detail pages include JobPosting JSON-LD for study but carry noindex and are omitted from the sitemap to discourage indexing as real jobs.
