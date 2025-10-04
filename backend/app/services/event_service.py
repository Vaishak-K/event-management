from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from datetime import datetime
from typing import List, Optional
from ..models.event import Event, Attendee
from ..schemas.event import EventCreate, AttendeeCreate, EventResponse
from fastapi import HTTPException, status

class EventService:
    
    @staticmethod
    def create_event(db: Session, event: EventCreate) -> Event:
        """Create a new event"""
        # Validate dates
        if event.start_time < datetime.now(event.start_time.tzinfo):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Event start time must be in the future"
            )
        
        db_event = Event(**event.model_dump())
        db.add(db_event)
        db.commit()
        db.refresh(db_event)
        return db_event
    
    @staticmethod
    def get_upcoming_events(db: Session) -> List[Event]:
        """Get all upcoming events"""
        now = datetime.utcnow()
        return db.query(Event).filter(Event.start_time > now).order_by(Event.start_time).all()
    
    @staticmethod
    def get_event_by_id(db: Session, event_id: int) -> Optional[Event]:
        """Get event by ID"""
        return db.query(Event).filter(Event.id == event_id).first()
    
    @staticmethod
    def register_attendee(db: Session, event_id: int, attendee: AttendeeCreate) -> Attendee:
        """Register an attendee for an event"""
        # Check if event exists
        event = db.query(Event).filter(Event.id == event_id).first()
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found"
            )
        
        # Check if event has already started
        if event.start_time < datetime.now(event.start_time.tzinfo):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot register for an event that has already started"
            )
        
        # Check for duplicate registration
        existing_attendee = db.query(Attendee).filter(
            and_(Attendee.event_id == event_id, Attendee.email == attendee.email)
        ).first()
        
        if existing_attendee:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered for this event"
            )
        
        # Check capacity
        current_count = db.query(func.count(Attendee.id)).filter(
            Attendee.event_id == event_id
        ).scalar()
        
        if current_count >= event.max_capacity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Event is at full capacity"
            )
        
        # Create attendee
        db_attendee = Attendee(
            event_id=event_id,
            name=attendee.name,
            email=attendee.email
        )
        db.add(db_attendee)
        db.commit()
        db.refresh(db_attendee)
        return db_attendee
    
    @staticmethod
    def get_attendees(
        db: Session, 
        event_id: int, 
        page: int = 1, 
        page_size: int = 10
    ) -> tuple[List[Attendee], int]:
        """Get paginated attendees for an event"""
        # Check if event exists
        event = db.query(Event).filter(Event.id == event_id).first()
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found"
            )
        
        # Get total count
        total = db.query(func.count(Attendee.id)).filter(
            Attendee.event_id == event_id
        ).scalar()
        
        # Get paginated results
        attendees = db.query(Attendee).filter(
            Attendee.event_id == event_id
        ).offset((page - 1) * page_size).limit(page_size).all()
        
        return attendees, total
    
    @staticmethod
    def get_event_with_counts(db: Session, event: Event) -> dict:
        """Get event with registered and available counts"""
        registered_count = db.query(func.count(Attendee.id)).filter(
            Attendee.event_id == event.id
        ).scalar()
        
        return {
            **event.__dict__,
            "registered_count": registered_count,
            "available_spots": event.max_capacity - registered_count
        }