import os
os.environ["DATABASE_URL"] = "sqlite:///./test_signalforge.db"
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    assert client.get("/health").json()["status"] == "ok"

def test_create_and_list_event():
    response = client.post("/api/events", json={"event_type":"login_burst","source":"test","amount":90000,"frequency":25,"deviation":8})
    assert response.status_code == 201
    assert response.json()["risk_level"] == "HIGH"
    assert client.get("/api/events").status_code == 200
