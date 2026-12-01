from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from .config import settings
from .database import Base, engine, get_db
from .models import Event
from .schemas import EventCreate, EventOut, MetricsOut
from .scoring import score_event

Base.metadata.create_all(bind=engine)
app = FastAPI(title=settings.app_name, version="1.0.0", description="Explainable operational anomaly intelligence demo API")
origins = [x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "signalforge-ai"}

@app.post("/api/events", response_model=EventOut, status_code=201)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    result = score_event(payload.amount, payload.frequency, payload.deviation)
    event = Event(**payload.model_dump(), risk_score=result.score, risk_level=result.level, explanation=result.explanation)
    db.add(event); db.commit(); db.refresh(event)
    return event

@app.get("/api/events", response_model=list[EventOut])
def list_events(limit: int = Query(default=50, ge=1, le=200), risk: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Event)
    if risk:
        normalized = risk.upper()
        if normalized not in {"LOW", "MEDIUM", "HIGH"}:
            raise HTTPException(status_code=400, detail="risk must be LOW, MEDIUM, or HIGH")
        query = query.filter(Event.risk_level == normalized)
    return query.order_by(desc(Event.created_at)).limit(limit).all()

@app.get("/api/metrics", response_model=MetricsOut)
def metrics(db: Session = Depends(get_db)):
    total = db.query(func.count(Event.id)).scalar() or 0
    high = db.query(func.count(Event.id)).filter(Event.risk_level == "HIGH").scalar() or 0
    medium = db.query(func.count(Event.id)).filter(Event.risk_level == "MEDIUM").scalar() or 0
    low = db.query(func.count(Event.id)).filter(Event.risk_level == "LOW").scalar() or 0
    avg = db.query(func.avg(Event.risk_score)).scalar() or 0
    return MetricsOut(total_events=total, high_risk=high, medium_risk=medium, low_risk=low, average_risk=round(float(avg), 4))
