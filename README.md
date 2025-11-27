# SpeakUp2

Speech coaching demo with AI-assisted feedback, audio uploads, and references to acclaimed speeches.

## Backend
- Flask + Whisper for transcription and GPT-backed feedback.
- Optional cloud speech corpus: set `DATABASE_URL` to a managed Postgres/SQL database. The app will read references from the cloud store and fall back to the bundled corpus when empty.
- Run the curated scraper to refresh the corpus with trusted transcripts:
  ```bash
  cd backend
  DATABASE_URL=postgresql+psycopg2://user:pass@host:5432/db python speech_scraper.py
  ```
  The scraper only pulls from reputable archives defined in `speech_scraper.py` to avoid low-quality content.

## Frontend
React SPA (see `frontend/`) with upload/record controls, context selectors, and a results dashboard. Start with your preferred React tooling (e.g., `npm install && npm start`).
