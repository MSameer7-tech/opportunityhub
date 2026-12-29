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
      <h2>Scrape role, stipend and location</h2>
      <p>
        Each internship card holds three values. The labels sit outside the
        selectors, so the extracted text is ready for CSV. For jobs, use .salary
        instead of .stipend.
      </p>
      <pre>{`import requests
from bs4 import BeautifulSoup

base = "${base}"
response = requests.get(base + "/internships", timeout=15)
response.raise_for_status()
soup = BeautifulSoup(response.content, "html.parser")

rows = []
for card in soup.select(".opportunity-card"):
    role = card.select_one(".role").get_text(strip=True)
    stipend = card.select_one(".stipend").get_text(strip=True)
    location = card.select_one(".location").get_text(strip=True)
    print(role, stipend, location, sep=" | ")
    rows.append([role, stipend, location])`}</pre>
      <h2>Export to CSV</h2>
      <pre>{`import csv

with open("internships.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)
    writer.writerow(["Role", "Stipend", "Location"])
    writer.writerows(rows)`}</pre>
      <h2>Try another page</h2>
      <p>
        Replace /internships with /internships/page/2 in the request above. Each
        full page has nine cards. Browser filters run locally, so use the JSON
        example for filtered results.
      </p>
      <h2>Selector reference</h2>
      <pre>{`article.opportunity-card
  .role  .stipend  .location  .salary (jobs)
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
