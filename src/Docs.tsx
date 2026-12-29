import { useEffect, useState } from "react";
import type { Job } from "./data";
export default function Docs({ sample }: { sample: Job }) {
  const [base, set] = useState("http://localhost:4173");
  useEffect(() => set(location.origin), []);
  return (
    <section className="wrap detail">
      <h1>Developer playground</h1>
      <p>
        Web scraping turns page elements into structured records. Practice on
        these fictional listings using the production build. Install
        dependencies with{" "}
        <code>python -m pip install requests beautifulsoup4</code>.
      </p>
      <h2>Static datasets</h2>
      <p>
        Download complete files and filter locally. There is no live API or
        database. Jobs includes every non-internship.
      </p>
      <div className="chips">
        {[
          "opportunities",
          "jobs",
          "internships",
          "companies",
          "categories",
          "skills",
        ].map((x) => (
          <a key={x} download href={"/data/" + x + ".json"}>
            {x}.json
          </a>
        ))}
        {["sample.csv", "sample.json", "scraper.py"].map((x) => (
          <a key={x} download href={"/" + x}>
            {x}
          </a>
        ))}
      </div>
      <h2>Fetch and filter JSON</h2>
      <pre>{`import requests

base = "${base}"
response = requests.get(base + "/data/opportunities.json", timeout=15)
response.raise_for_status()
opportunities = response.json()
for opportunity in opportunities:
    print(opportunity["title"])

remote = [job for job in opportunities if job["work_mode"] == "remote"]
print(remote[:5])`}</pre>
      <h2>Scrape HTML and follow pagination</h2>
      <p>
        Static pages contain nine cards each, except the last. Query filters run
        in the browser. Use the JSON example for filtered results.
      </p>
      <pre>{`import requests
from bs4 import BeautifulSoup

base = "${base}"
def page(path):
    response = requests.get(base + path, timeout=15)
    response.raise_for_status()
    return BeautifulSoup(response.text, "html.parser")

soup = page("/opportunities")
rows = []
for doc in [soup] + [page(a["href"]) for a in soup.select(".pages a:not([aria-current])")]:
    for card in doc.select("article.opportunity-card"):
        title = card.select_one(".opportunity-title")
        company = card.select_one(".company-name")
        if title and company:
            rows.append([title.get_text(strip=True), company.get_text(strip=True)])
            print(*rows[-1])`}</pre>
      <h2>Export to CSV</h2>
      <p>
        Append this to the HTML example to write a header and one row per
        listing.
      </p>
      <pre>{`import csv

with open("listings.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)
    writer.writerow(["title", "company"])
    writer.writerows(rows)`}</pre>
      <h2>Selector reference</h2>
      <pre>{`article.opportunity-card
  .opportunity-title     .company-name
  .opportunity-location  .opportunity-type
  .salary-range          .posted-date
  .application-deadline  a.opportunity-link

Card attributes
data-job-id, data-company, data-location,
data-category, data-opportunity-type`}</pre>
      <h2>Record schema</h2>
      <p>
        Join on company.id. Dates use ISO 8601 and salaries use local currency
        per period. City, duration, company.logo and company.website can be
        null. Categories and skills are string arrays.
      </p>
      <pre>{JSON.stringify(sample, null, 2)}</pre>
    </section>
  );
}
