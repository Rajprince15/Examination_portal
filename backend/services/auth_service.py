from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Optional
from datetime import timedelta

from models import User
from schemas import UserRegister, UserLogin, Token, UserResponse
from utils.security import hash_password, verify_password, create_access_token
from utils.validators import validate_email, validate_password, validate_role
from utils.helpers import generate_uuid
import logging

logger = logging.getLogger(__name__)

class AuthService:
    """
    Service for authentication operations
    """
    
    @staticmethod
    def register_user(user_data: UserRegister, db: Session) -> UserResponse:
        """
        Register a new user
        
        Args:
            user_data: User registration data
            db: Database session
        
        Returns:
            Created user (without password)
        
        Raises:
            HTTPException: If validation fails or user already exists
        """
        # Validate email
        is_valid, error_msg = validate_email(user_data.email)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg
            )
        
        # Validate password
        is_valid, error_msg = validate_password(user_data.password)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg
            )
        
        # Validate role
        is_valid, error_msg = validate_role(user_data.role)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg
            )
        
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        try:
            new_user = User(
                id=generate_uuid(),
                email=user_data.email,
                password_hash=hash_password(user_data.password),
                full_name=user_data.full_name,
                role=user_data.role,
                is_active=True
            )
            
            db.add(new_user)
            db.commit()
            db.refresh(new_user)
            
            logger.info(f"User registered successfully: {new_user.email}")
            return new_user
        
        except Exception as e:
            db.rollback()
            logger.error(f"Error registering user: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error registering user: {str(e)}"
            )
    
    @staticmethod
    def login_user(credentials: UserLogin, db: Session) -> Token:
        """
        Login user and return JWT token
        
        Args:
            credentials: User login credentials
            db: Database session
        
        Returns:
            Token with user info
        
        Raises:
            HTTPException: If credentials are invalid
        """
        # Get user by email
        user = db.query(User).filter(User.email == credentials.email).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Verify password
        if not verify_password(credentials.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Check if user is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Inactive user account"
            )
        
        # Create access token
        access_token = create_access_token(
            data={"sub": user.id}
        )
        
        logger.info(f"User logged in successfully: {user.email}")
        
        return Token(
            access_token=access_token,
            token_type="Bearer",
            user=UserResponse.model_validate(user)
        )
    
    @staticmethod
    def get_user_by_id(user_id: str, db: Session) -> Optional[User]:
        """
        Get user by ID
        
        Args:
            user_id: User ID
            db: Database session
        
        Returns:
            User object or None
        """
        return db.query(User).filter(User.id == user_id).first()
    
    @staticmethod
    def get_user_by_email(email: str, db: Session) -> Optional[User]:
        """
        Get user by email
        
        Args:
            email: User email
            db: Database session
        
        Returns:
            User object or None
        """
        return db.query(User).filter(User.email == email).first()
