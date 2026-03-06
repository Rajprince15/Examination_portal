import uuid
from datetime import datetime
from typing import Any, Optional

def generate_uuid() -> str:
    """Generate a new UUID string"""
    return str(uuid.uuid4())

def format_datetime(dt: Optional[datetime]) -> Optional[str]:
    """Format datetime to ISO 8601 string"""
    if dt is None:
        return None
    return dt.isoformat()

def calculate_percentage(obtained: float, total: float) -> float:
    """Calculate percentage with 2 decimal places"""
    if total == 0:
        return 0.0
    return round((obtained / total) * 100, 2)

def calculate_grade(percentage: float) -> str:
    """Calculate grade based on percentage"""
    if percentage >= 90:
        return 'A'
    elif percentage >= 75:
        return 'B'
    elif percentage >= 60:
        return 'C'
    elif percentage >= 50:
        return 'D'
    else:
        return 'F'

def determine_pass_status(marks_obtained: float, passing_marks: float) -> str:
    """Determine if student passed or failed"""
    return 'pass' if marks_obtained >= passing_marks else 'fail'
c