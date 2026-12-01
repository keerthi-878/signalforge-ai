from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class EventCreate(BaseModel):
    event_type: str = Field(min_length=2, max_length=80)
    source: str = Field(default="manual", min_length=2, max_length=120)
    amount: float = Field(default=0, ge=0, le=1_000_000_000)
    frequency: float = Field(default=1, ge=0, le=1_000_000)
    deviation: float = Field(default=0, ge=0, le=1_000_000)

class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_type: str
    source: str
    amount: float
    frequency: float
    deviation: float
    risk_score: float
    risk_level: str
    explanation: str
    created_at: datetime

class MetricsOut(BaseModel):
    total_events: int
    high_risk: int
    medium_risk: int
    low_risk: int
    average_risk: float
