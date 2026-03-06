import re
from typing import Optional

def validate_email(email: str) -> tuple[bool, Optional[str]]:
    """
    Validate email format
    
    Returns:
        (is_valid, error_message)
    """
    if not email:
        return False, "Email is required"
    
    # Basic email regex
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        return False, "Invalid email format"
    
    return True, None

def validate_password(password: str) -> tuple[bool, Optional[str]]:
    """
    Validate password strength
    
    Returns:
        (is_valid, error_message)
    """
    if not password:
        return False, "Password is required"
    
    if len(password) < 6:
        return False, "Password must be at least 6 characters long"
    
    return True, None

def validate_role(role: str) -> tuple[bool, Optional[str]]:
    """
    Validate user role
    
    Returns:
        (is_valid, error_message)
    """
    valid_roles = ['admin', 'student']
    if role not in valid_roles:
        return False, f"Role must be one of: {', '.join(valid_roles)}"
    
    return True, None
