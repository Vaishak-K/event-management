import pytest
from fastapi.testclient import TestClient
from datetime import datetime, timedelta
from app.main import app
from app.database import get_db, Base, engine
from sqlalchemy.orm import Session

client = TestClient(app)

@pytest.fixture(scope="function")
def test_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_create_event(test_db):
    response = client.post("/events/", json={
        "name": "Tech Conference",
        "location": "Mumbai",
        "start_time": (datetime.now() + timedelta(days=7)).isoformat(),
        "end_time": (datetime.now() + timedelta(days=7, hours=5)).isoformat(),
        "max_capacity": 100
    })
    assert response.status_code == 201
    assert response.json()["name"] == "Tech Conference"

def test_register_attendee(test_db):
    # Create event
    event_response = client.post("/events/", json={
        "name": "Workshop",
        "location": "Delhi",
        "start_time": (datetime.now() + timedelta(days=3)).isoformat(),
        "end_time": (datetime.now() + timedelta(days=3, hours=2)).isoformat(),
        "max_capacity": 2
    })
    event_id = event_response.json()["id"]
    
    # Register attendee
    response = client.post(f"/events/{event_id}/register", json={
        "name": "John Doe",
        "email": "john@example.com"
    })
    assert response.status_code == 201

def test_duplicate_registration(test_db):
    # Create event and register once
    event_response = client.post("/events/", json={
        "name": "Seminar",
        "location": "Bangalore",
        "start_time": (datetime.now() + timedelta(days=5)).isoformat(),
        "end_time": (datetime.now() + timedelta(days=5, hours=3)).isoformat(),
        "max_capacity": 50
    })
    event_id = event_response.json()["id"]
    
    client.post(f"/events/{event_id}/register", json={
        "name": "Jane Doe",
        "email": "jane@example.com"
    })
    
    # Try duplicate
    response = client.post(f"/events/{event_id}/register", json={
        "name": "Jane Smith",
        "email": "jane@example.com"
    })
    assert response.status_code == 409