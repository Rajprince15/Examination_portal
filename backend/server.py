from fastapi import FastAPI, APIRouter, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from dotenv import load_dotenv
from pathlib import Path
import os
import logging
from typing import List
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
import uuid

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Import database and models
from config.database import get_db, engine
from config.settings import settings
from models import User, Question, Exam, ExamAttempt, Answer, Result

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Examination Portal API",
    description="Advanced Online Examination Portal with MySQL Backend",
    version="1.0.0"
)

# Create API router with /api prefix
api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for API
class HealthCheck(BaseModel):
    status: str
    message: str
    database: str
    timestamp: datetime

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

# Health check endpoint
@api_router.get("/", response_model=HealthCheck)
async def root(db: Session = Depends(get_db)):
    """Health check endpoint"""
    try:
        # Test database connection
        db.execute(text("SELECT 1")).scalar()
        db_status = "connected"
    except Exception as e:
        logger.error(f"Database connection error: {e}")
        db_status = f"error: {str(e)}"
    
    return HealthCheck(
        status="healthy",
        message="Examination Portal API is running",
        database=db_status,
        timestamp=datetime.utcnow()
    )

@api_router.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """Detailed health check"""
    try:
        # Check database
        db.execute(text("SELECT 1")).scalar()
        
        # Count records in each table
        users_count = db.query(User).count()
        questions_count = db.query(Question).count()
        exams_count = db.query(Exam).count()
        
        return {
            "status": "healthy",
            "database": "connected",
            "mysql": "operational",
            "records": {
                "users": users_count,
                "questions": questions_count,
                "exams": exams_count
            },
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Service unhealthy: {str(e)}"
        )

@api_router.get("/users", response_model=List[UserResponse])
async def get_users(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get all users (for testing)"""
    try:
        users = db.query(User).offset(skip).limit(limit).all()
        return users
    except Exception as e:
        logger.error(f"Error fetching users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching users: {str(e)}"
        )

@api_router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: str, db: Session = Depends(get_db)):
    """Get user by ID"""
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with id {user_id} not found"
            )
        return user
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching user: {str(e)}"
        )

@api_router.get("/database/tables")
async def get_database_tables(db: Session = Depends(get_db)):
    """Get all database tables and their row counts"""
    try:
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        table_info = {}
        for table in tables:
            try:
                count = db.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
                table_info[table] = count
            except:
                table_info[table] = "error"
        
        return {
            "total_tables": len(tables),
            "tables": table_info,
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        logger.error(f"Error fetching tables: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error: {str(e)}"
        )

# Include router in app
app.include_router(api_router)

# Startup event
@app.on_event("startup")
async def startup_event():
    logger.info("=" * 60)
    logger.info("EXAMINATION PORTAL API - STARTING")
    logger.info("=" * 60)
    logger.info(f"Database: MySQL - {settings.MYSQL_DATABASE}")
    logger.info(f"Host: {settings.MYSQL_HOST}:{settings.MYSQL_PORT}")
    logger.info(f"CORS Origins: {settings.CORS_ORIGINS}")
    logger.info("=" * 60)

# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down Examination Portal API...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )
