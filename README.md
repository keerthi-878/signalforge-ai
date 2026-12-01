# SignalForge AI — Explainable Operational Risk Intelligence

A full-stack platform that accepts operational events, scores anomaly risk using transparent feature rules, persists the event stream and exposes monitoring metrics.

## Features
- FastAPI REST API with Pydantic validation and SQLAlchemy persistence
- Explainable bounded risk scoring using amount, event frequency and baseline deviation
- Risk levels: LOW / MEDIUM / HIGH
- Dashboard with event stream, metrics and event submission
- Automated unit/API tests, Docker and deployment manifest
- SQLite by default; PostgreSQL supported through `DATABASE_URL`

## Run locally
### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```
API docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173. Set `VITE_API_URL` to the deployed API origin when hosted separately.

### Docker
From this directory: `docker compose up --build`. UI: http://localhost:8080, API: http://localhost:8000.

## Tests
```bash
cd backend
pytest
```

## Deploy
- Deploy `backend/` as a Docker web service using `backend/render.yaml` (or point the host to `backend/Dockerfile`).
- Set `CORS_ORIGINS` to the exact deployed frontend origin.
- Set `DATABASE_URL` to a persistent PostgreSQL connection string for durable production-like data. The included SQLite file on ephemeral hosts may be reset.
- Build frontend with `VITE_API_URL=https://YOUR-API-HOST`.
- Publish `frontend/dist` on Cloudflare Pages, Vercel or another static host.

## API
- `GET /health`
- `POST /api/events`
- `GET /api/events?limit=50&risk=HIGH`
- `GET /api/metrics`

## Model limitations
The scoring engine is intentionally explainable and deterministic for interview discussion. It is not trained on real labelled data, is not calibrated, and must not be represented as validated fraud detection. Replace it with a properly evaluated model and governance process before any real operational use.
