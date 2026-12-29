"""Run after npm run build and npm run preview."""
import csv
import sys

import requests
from bs4 import BeautifulSoup

base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:4173"
response = requests.get(base + "/internships", timeout=15)
response.raise_for_status()
soup = BeautifulSoup(response.content, "html.parser")

with open("internships.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)
    writer.writerow(["Role", "Stipend", "Location"])

    for card in soup.select(".opportunity-card"):
        role = card.select_one(".role").get_text(strip=True)
        stipend = card.select_one(".stipend").get_text(strip=True)
        location = card.select_one(".location").get_text(strip=True)

        print(role, stipend, location, sep=" | ")
        writer.writerow([role, stipend, location])
