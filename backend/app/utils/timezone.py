import pytz
from datetime import datetime
from ..config import get_settings

def convert_to_timezone(dt: datetime, target_timezone: str = None) -> datetime:
    """Convert datetime to target timezone"""
    settings = get_settings()
    tz = pytz.timezone(target_timezone or settings.timezone)
    
    if dt.tzinfo is None:
        # If naive, assume it's in UTC
        dt = pytz.utc.localize(dt)
    
    return dt.astimezone(tz)

def get_current_time_in_timezone(timezone: str = None) -> datetime:
    """Get current time in specified timezone"""
    settings = get_settings()
    tz = pytz.timezone(timezone or settings.timezone)
    return datetime.now(tz)