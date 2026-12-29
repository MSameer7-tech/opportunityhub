"""Run with python scraper.py https://your-site.example"""
import sys
import csv
from urllib.parse import urljoin
import requests
from bs4 import BeautifulSoup

base = sys.argv[1].rstrip("/") if len(sys.argv)>1 else "http://localhost:4173"
def scrape(path):
    response = requests.get(urljoin(base, path), timeout=15)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "html.parser")
    for card in soup.select("article.opportunity-card"):
        yield {
            "id": card["data-job-id"],
            "title": card.select_one(".opportunity-title").get_text(strip=True),
            "company": card.select_one(".company-name").get_text(strip=True),
            "url": urljoin(base, card.select_one("a.opportunity-link")["href"])
        }

if __name__ == "__main__":
    rows = list(scrape("/opportunities"))
    with open("sample.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    print(f"Exported {len(rows)} cards")
