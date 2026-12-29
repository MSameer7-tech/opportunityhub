import requests
from bs4 import BeautifulSoup
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'public'))
from scraper import base, scrape
def get(path):
    r=requests.get(base+path,timeout=15)
    r.raise_for_status()
    return r
for key in ['companies','categories','skills','internships','jobs','opportunities']:
    rows=get('/data/'+key+'.json').json()
    assert rows
ids=[]
for i in range(1,13):
    path='/opportunities'+(f'/page/{i}' if i>1 else '')
    ids.extend(j['id'] for j in scrape(path))
    soup=BeautifulSoup(get(path).text,'html.parser')
    for card in soup.select('article.opportunity-card'):
        for name in 'opportunity-title company-name opportunity-location opportunity-type salary-range posted-date application-deadline opportunity-link'.split():
            assert card.select_one('.'+name)
assert len(set(ids))==len(ids)==100
for j in rows:
    soup=BeautifulSoup(get('/opportunities/'+j['slug']).text,'html.parser')
    assert soup.h1.text==j['title'] and soup.select_one('script[type="application/ld+json"]')
print('Verified 6 datasets, 100 cards and 100 static details')
