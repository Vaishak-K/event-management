from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
from typing import Optional

class EventCreate(BaseModel):
    name: str
    location: str
    start_time: datetime
    end_time: datetime
    max_capacity: int
    
    @field_validator('max_capacity')
    @classmethod
    def validate_capacity(cls, v):
        if v < 1:
            raise ValueError('max_capacity must be at least 1')
        return v
    
    @field_validator('end_time')
    @classmethod
    def validate_end_time(cls, v, info):
        if 'start_time' in info.data and v <= info.data['start_time']:
            raise ValueError('end_time must be after start_time')
        return v

class EventResponse(BaseModel):
    id: int
    name: str
    location: str
    start_time: datetime
    end_time: datetime
    max_capacity: int
    registered_count: int
    available_spots: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class AttendeeCreate(BaseModel):
    name: str
    email: EmailStr
    
    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        if len(v.strip()) < 2:
            raise ValueError('name must be at least 2 characters')
        return v.strip()

class AttendeeResponse(BaseModel):
    id: int
    event_id: int
    name: str
    email: str
    registered_at: datetime
    
    class Config:
        from_attributes = True

class PaginatedAttendees(BaseModel):
    attendees: list[AttendeeResponse]
    total: int
    page: int
    page_size: int
    total_pages: int