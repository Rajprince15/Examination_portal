from fastapi import Depends, HTTPException, status
from models import User
from .auth_middleware import get_current_active_user

async def require_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency to require admin role
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        User object if user is admin
    
    Raises:
        HTTPException: If user is not admin
    """
    if current_user.role != 'admin':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user

async def require_student(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency to require student role
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        User object if user is student
    
    Raises:
        HTTPException: If user is not student
    """
    if current_user.role != 'student':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student access required"
        )
    return current_user
