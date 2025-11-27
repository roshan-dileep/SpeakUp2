"""Database utilities for speech metadata storage.

The repository prefers a cloud-hosted database when DATABASE_URL is set.
This keeps us flexible across Postgres, Neon, Supabase, or any managed
SQL provider.
"""
import os
from contextlib import contextmanager
from typing import Iterator

from sqlalchemy import create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import sessionmaker, DeclarativeBase


DATABASE_URL = os.getenv("DATABASE_URL")


class Base(DeclarativeBase):
    pass


def build_engine():
    if not DATABASE_URL:
        return None
    # pool_pre_ping guards against stale connections in serverless/cloud DBs
    return create_engine(DATABASE_URL, pool_pre_ping=True, future=True)


ENGINE = build_engine()
SessionLocal = sessionmaker(ENGINE) if ENGINE else None


@contextmanager
def get_session() -> Iterator:
    if not SessionLocal:
        yield None
        return
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except SQLAlchemyError:
        session.rollback()
        raise
    finally:
        session.close()


__all__ = ["ENGINE", "SessionLocal", "get_session", "Base"]
