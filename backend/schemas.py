# Pydantic schemas for API requests and responses
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List
from datetime import datetime

# ============================================
# Authentication Schemas
# ============================================

class UserRegister(BaseModel):
    """Schema for user registration"""
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=1)
    role: str = Field(..., pattern='^(admin|student)$')

class UserLogin(BaseModel):
    """Schema for user login"""
    email: EmailStr
    password: str

class Token(BaseModel):
    """Schema for JWT token response"""
    access_token: str
    token_type: str = "Bearer"
    user: 'UserResponse'

class UserResponse(BaseModel):
    """Schema for user response (without password)"""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

class UserUpdate(BaseModel):
    """Schema for updating user"""
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = None

# ============================================
# Question Schemas
# ============================================

class QuestionBase(BaseModel):
    """Base schema for question"""
    question_text: str
    question_type: str = Field(..., pattern='^(mcq|descriptive)$')
    subject: str
    difficulty: str = Field(..., pattern='^(easy|medium|hard)$')
    marks: int = Field(..., gt=0)
    negative_marks: float = Field(default=0.0, ge=0)
    tags: Optional[List[str]] = None
    options: Optional[List[str]] = None  # For MCQ
    correct_answer: Optional[str] = None  # For MCQ

class QuestionCreate(QuestionBase):
    """Schema for creating a question"""
    pass

class QuestionUpdate(BaseModel):
    """Schema for updating a question"""
    question_text: Optional[str] = None
    question_type: Optional[str] = Field(None, pattern='^(mcq|descriptive)$')
    subject: Optional[str] = None
    difficulty: Optional[str] = Field(None, pattern='^(easy|medium|hard)$')
    marks: Optional[int] = Field(None, gt=0)
    negative_marks: Optional[float] = Field(None, ge=0)
    tags: Optional[List[str]] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = None

class QuestionResponse(BaseModel):
    """Schema for question response"""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    question_text: str
    question_type: str
    subject: str
    difficulty: str
    marks: int
    negative_marks: float
    tags: Optional[List[str]] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[str] = None
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

# ============================================
# Exam Schemas
# ============================================

class ExamBase(BaseModel):
    """Base schema for exam"""
    title: str
    description: Optional[str] = None
    subject: str
    duration_minutes: int = Field(..., gt=0)
    total_marks: int = Field(..., gt=0)
    passing_marks: int = Field(..., ge=0)
    negative_marking_enabled: bool = False
    max_attempts: int = Field(default=1, gt=0)
    randomize_questions: bool = True
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    question_ids: List[str]

class ExamCreate(ExamBase):
    """Schema for creating an exam"""
    pass

class ExamUpdate(BaseModel):
    """Schema for updating an exam"""
    title: Optional[str] = None
    description: Optional[str] = None
    subject: Optional[str] = None
    duration_minutes: Optional[int] = Field(None, gt=0)
    total_marks: Optional[int] = Field(None, gt=0)
    passing_marks: Optional[int] = Field(None, ge=0)
    negative_marking_enabled: Optional[bool] = None
    max_attempts: Optional[int] = Field(None, gt=0)
    randomize_questions: Optional[bool] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    question_ids: Optional[List[str]] = None

class ExamResponse(BaseModel):
    """Schema for exam response"""
    model_config = ConfigDict(from_attributes=True)
    
    id: str
    title: str
    description: Optional[str] = None
    subject: str
    duration_minutes: int
    total_marks: int
    passing_marks: int
    negative_marking_enabled: bool
    status: str
    max_attempts: int
    randomize_questions: bool
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    question_ids: List[str]
    created_by: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

# ============================================
# Message Schemas
# ============================================

class MessageResponse(BaseModel):
    """Generic message response"""
    message: str
    detail: Optional[str] = None
