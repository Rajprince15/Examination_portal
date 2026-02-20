from sqlalchemy import Column, String, Text, Enum, Integer, Boolean, JSON, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.database import Base
import enum

class ExamStatus(str, enum.Enum):
    draft = "draft"
    published = "published"
    closed = "closed"

class Exam(Base):
    __tablename__ = "exams"
    
    id = Column(String(36), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, default=None)
    subject = Column(String(100), nullable=False, index=True)
    duration_minutes = Column(Integer, nullable=False)
    total_marks = Column(Integer, nullable=False)
    passing_marks = Column(Integer, nullable=False)
    negative_marking_enabled = Column(Boolean, default=False)
    status = Column(Enum('draft', 'published', 'closed', name='exam_status'), default='draft', index=True)
    start_date = Column(DateTime, default=None, index=True)
    end_date = Column(DateTime, default=None, index=True)
    max_attempts = Column(Integer, default=1)
    randomize_questions = Column(Boolean, default=True)
    question_ids = Column(JSON, nullable=False)  # Array of question IDs
    created_by = Column(String(36), ForeignKey('users.id', ondelete='SET NULL', onupdate='CASCADE'), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    creator = relationship("User", back_populates="exams_created", foreign_keys=[created_by])
    exam_attempts = relationship("ExamAttempt", back_populates="exam", cascade="all, delete-orphan")
    results = relationship("Result", back_populates="exam")
    
    # Constraints
    __table_args__ = (
        CheckConstraint('duration_minutes > 0', name='chk_duration_positive'),
        CheckConstraint('passing_marks >= 0 AND passing_marks <= total_marks', name='chk_passing_marks_valid'),
        CheckConstraint('max_attempts > 0', name='chk_max_attempts_positive'),
        CheckConstraint('start_date IS NULL OR end_date IS NULL OR start_date < end_date', name='chk_dates_valid'),
    )
    
    def __repr__(self):
        return f"<Exam(id={self.id}, title={self.title}, status={self.status})>"
