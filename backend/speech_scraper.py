from __future__ import annotations

import logging
from typing import Dict, Iterable, List

import requests
from bs4 import BeautifulSoup

from speech_repository import upsert_speeches

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

CURATED_SOURCES: List[Dict] = [
    # --- Original sources ---
    {
        "url": "https://www.americanrhetoric.com/speeches/mlkihaveadream.htm",
        "title": "I Have a Dream",
        "speaker": "Martin Luther King Jr.",
        "year": 1963,
        "audience": "civil rights rally",
        "type": "motivational",
        "themes": ["justice", "equality", "hope"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/fdrpearlharbor.htm",
        "title": "Pearl Harbor Address",
        "speaker": "Franklin D. Roosevelt",
        "year": 1941,
        "audience": "joint session of Congress",
        "type": "wartime",
        "themes": ["resolve", "unity", "defense"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/jfkrankennedyhoustonministerial.htm",
        "title": "Address to the Greater Houston Ministerial Association",
        "speaker": "John F. Kennedy",
        "year": 1960,
        "audience": "faith leaders",
        "type": "persuasive",
        "themes": ["faith", "tolerance", "public service"],
        "selectors": ["blockquote", ".Speech"]
    },

    # --- New added speeches ---
    {
        "url": "https://www.americanrhetoric.com/speeches/barackobama/barackobamayeswecan.htm",
        "title": "Yes We Can",
        "speaker": "Barack Obama",
        "year": 2008,
        "audience": "general public",
        "type": "motivational",
        "themes": ["hope", "unity", "change"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/malalaunitednations.htm",
        "title": "UN Youth Assembly Speech",
        "speaker": "Malala Yousafzai",
        "year": 2013,
        "audience": "united nations",
        "type": "motivational",
        "themes": ["education", "peace", "equality"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/winstonchurchilltheirfinesthour.htm",
        "title": "Their Finest Hour",
        "speaker": "Winston Churchill",
        "year": 1940,
        "audience": "british public",
        "type": "wartime",
        "themes": ["courage", "resilience", "determination"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/jfkinaugural.htm",
        "title": "Inaugural Address",
        "speaker": "John F. Kennedy",
        "year": 1961,
        "audience": "american public",
        "type": "political",
        "themes": ["service", "unity", "responsibility"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/stokelycarmichaelblackpower.htm",
        "title": "Black Power Speech",
        "speaker": "Stokely Carmichael",
        "year": 1966,
        "audience": "civil rights supporters",
        "type": "activist",
        "themes": ["freedom", "justice", "power"],
        "selectors": ["blockquote", ".Speech"]
    },
    {
        "url": "https://www.americanrhetoric.com/speeches/rfkmlkdeath.html",
        "title": "On the Death of Martin Luther King Jr.",
        "speaker": "Robert F. Kennedy",
        "year": 1968,
        "audience": "indianapolis crowd",
        "type": "informative",
        "themes": ["unity", "peace", "compassion"],
        "selectors": ["blockquote", ".Speech"]
    },
]

def _extract_text(soup: BeautifulSoup, selectors: Iterable[str]) -> str:
    for selector in selectors:
        nodes = soup.select(selector)
        if nodes:
            paragraphs = [node.get_text(" ", strip=True) for node in nodes]
            text = " ".join(paragraphs)
            if len(text.split()) > 80:
                return text
    body_text = soup.get_text(" ", strip=True)
    return " ".join(body_text.split()[:1200])

def fetch_speech(source: Dict) -> Dict:
    resp = requests.get(source["url"], timeout=20)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, "html.parser")
    excerpt = _extract_text(soup, source.get("selectors", []))

    return {
        "title": source["title"],
        "speaker": source["speaker"],
        "year": source.get("year"),
        "audience": source.get("audience", "general audience"),
        "type": source.get("type", "motivational"),
        "themes": source.get("themes", []),
        "excerpt": excerpt[:1200],
        "source_url": source["url"],
        "quality_score": 0.9,
    }

def scrape_and_store():
    scraped = []
    for source in CURATED_SOURCES:
        try:
            speech = fetch_speech(source)
            scraped.append(speech)
            logger.info("Scraped %s", source["title"])
        except Exception as exc:
            logger.warning("Skipping %s due to error: %s", source.get("url"), exc)

    if scraped:
        upsert_speeches(scraped)
    else:
        logger.warning("No speeches scraped; nothing to upsert.")

if __name__ == "__main__":
    scrape_and_store()
