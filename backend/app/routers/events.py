from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..schemas.event import (
    EventCreate, EventResponse, AttendeeCreate, 
    AttendeeResponse, PaginatedAttendees
)
from ..services.event_service import EventService
import math

router = APIRouter(prefix="/events", tags=["events"])

@router.post("/", response_model=EventResponse, status_code=201)
async def create_event(
    event: EventCreate,
    db: Session = Depends(get_db)
):
    """Create a new event"""
    db_event = EventService.create_event(db, event)
    return EventService.get_event_with_counts(db, db_event)

@router.get("/", response_model=List[EventResponse])
async def get_events(db: Session = Depends(get_db)):
    """Get all upcoming events"""
    events = EventService.get_upcoming_events(db)
    return [EventService.get_event_with_counts(db, event) for event in events]

@router.post("/{event_id}/register", response_model=AttendeeResponse, status_code=201)
async def register_attendee(
    event_id: int,
    attendee: AttendeeCreate,
    db: Session = Depends(get_db)
):
    """Register an attendee for an event"""
    return EventService.register_attendee(db, event_id, attendee)

@router.get("/{event_id}/attendees", response_model=PaginatedAttendees)
async def get_attendees(
    event_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get paginated attendees for an event"""
    attendees, total = EventService.get_attendees(db, event_id, page, page_size)
    
    return {
        "attendees": attendees,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size) if total > 0 else 0
    }