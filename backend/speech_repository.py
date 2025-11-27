"""Repository for pulling speech references from a cloud DB with local fallback."""
from __future__ import annotations

import logging
from typing import Iterable, List, Optional

from sqlalchemy import Column, Float, Integer, String, Text
from sqlalchemy.orm import Session

from db import ENGINE, Base, get_session
from speech_corpus import SPEECH_CORPUS

logger = logging.getLogger(__name__)


class Speech(Base):
    __tablename__ = "speeches"

    id = Column(Integer, primary_key=True)
    title = Column(String(255), nullable=False)
    speaker = Column(String(255), nullable=False)
    year = Column(Integer)
    audience = Column(String(255), nullable=False)
    type = Column(String(128), nullable=False)
    themes = Column(Text, default="")
    excerpt = Column(Text, default="")
    source_url = Column(String(512))
    quality_score = Column(Float, default=0.0)

    @property
    def theme_list(self) -> List[str]:
        return [t.strip() for t in (self.themes or "").split(",") if t.strip()]

    def as_dict(self):
        return {
            "title": self.title,
            "speaker": self.speaker,
            "year": self.year,
            "audience": self.audience,
            "type": self.type,
            "themes": self.theme_list,
            "excerpt": self.excerpt,
            "source_url": self.source_url,
            "quality_score": self.quality_score,
        }


# Create tables if a cloud database is configured
if ENGINE:
    Base.metadata.create_all(ENGINE)


def _normalize_objectives(objectives: Optional[str]) -> str:
    return (objectives or "").lower()


def _score_reference(ref, speech_type: str, audience: str, objectives: str) -> float:
    score = 0.0
    if speech_type and speech_type.lower() in (ref.get("type") or "").lower():
        score += 3
    if audience and audience.lower() in (ref.get("audience") or "").lower():
        score += 2
    themes = ref.get("themes") or []
    score += sum(1 for theme in themes if theme.lower() in objectives)
    score += float(ref.get("quality_score") or 0) * 0.5
    return score


def _query_cloud_speeches() -> List[dict]:
    if not ENGINE:
        return []

    with get_session() as session:  # type: Session
        if session is None:
            return []
        rows = session.query(Speech).all()
        return [row.as_dict() for row in rows]


def _local_corpus() -> List[dict]:
    enriched = []
    for item in SPEECH_CORPUS:
        enriched.append({
            **item,
            "quality_score": item.get("quality_score", 0.6),
            "source_url": item.get("source_url"),
        })
    return enriched


def load_reference_speeches(speech_type: str, audience: str, objectives: str, top_n: int = 5) -> List[dict]:
    """Prefer cloud-sourced speeches; fallback to the bundled corpus."""
    objectives_norm = _normalize_objectives(objectives)

    candidates = _query_cloud_speeches() or _local_corpus()
    if not candidates:
        return []

    scored = [
        (_score_reference(ref, speech_type, audience, objectives_norm), ref)
        for ref in candidates
    ]
    scored.sort(key=lambda item: item[0], reverse=True)
    return [ref for score, ref in scored if score > 0][:top_n] or candidates[:top_n]


def upsert_speeches(speeches: Iterable[dict]):
    """Insert or update speeches in the configured cloud DB."""
    if not ENGINE:
        logger.warning("DATABASE_URL is not configured; skipping cloud upsert.")
        return

    speech_list = list(speeches)

    with get_session() as session:  # type: Session
        if session is None:
            return

        for speech in speech_list:
            existing = session.query(Speech).filter_by(title=speech["title"], speaker=speech["speaker"]).first()
            payload = {k: speech.get(k) for k in [
                "title", "speaker", "year", "audience", "type", "excerpt", "source_url"
            ]}
            payload["quality_score"] = float(speech.get("quality_score") or 0)
            payload["themes"] = ", ".join(speech.get("themes") or [])

            if existing:
                for key, value in payload.items():
                    setattr(existing, key, value)
            else:
                session.add(Speech(**payload))

        logger.info("Upserted %s speeches into cloud database.", len(speech_list))
