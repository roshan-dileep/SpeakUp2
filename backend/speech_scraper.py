"""Scrape curated, high-quality speeches and sync them to the cloud DB.

This module intentionally avoids broad crawling; instead it fetches
known speeches from reputable archives so we don't ingest low-quality
transcripts. Run it manually when refreshing the corpus:

    DATABASE_URL=postgresql+psycopg2://... python speech_scraper.py
"""
from __future__ import annotations

import logging
from typing import Dict, Iterable, List

import requests
from bs4 import BeautifulSoup

from speech_repository import upsert_speeches

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

CURATED_SOURCES: List[Dict] = [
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
]


def _extract_text(soup: BeautifulSoup, selectors: Iterable[str]) -> str:
    for selector in selectors:
        nodes = soup.select(selector)
        if nodes:
            paragraphs = [node.get_text(" ", strip=True) for node in nodes]
            text = " ".join(paragraphs)
            if len(text.split()) > 80:
                return text
    # fallback to body text if selectors are stale
    body_text = soup.get_text(" ", strip=True)
    return " ".join(body_text.split()[:1200])  # trim to sane size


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
            logger.info("Scraped %s", speech["title"])
        except Exception as exc:  # noqa: BLE001 - log and continue through sources
            logger.warning("Skipping %s due to error: %s", source.get("url"), exc)

    if scraped:
        upsert_speeches(scraped)
    else:
        logger.warning("No speeches scraped; nothing to upsert.")


if __name__ == "__main__":
    scrape_and_store()
