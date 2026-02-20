from sqlalchemy import Column, String, Text, Enum, Integer, DECIMAL, JSON, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.database import Base
import enum

class QuestionType(str, enum.Enum):
    mcq = "mcq"
    descriptive = "descriptive"

class DifficultyLevel(str, enum.Enum):
    easy = "easy"
    medium = "medium"
    hard = "hard"

class Question(Base):
    __tablename__ = "questions"
    
    id = Column(String(36), primary_key=True, index=True)
    question_text = Column(Text, nullable=False)
    question_type = Column(Enum('mcq', 'descriptive', name='question_type'), nullable=False, index=True)
    subject = Column(String(100), nullable=False, index=True)
    difficulty = Column(Enum('easy', 'medium', 'hard', name='difficulty_level'), nullable=False, index=True)
    options = Column(JSON, default=None)  # For MCQ options (array of strings)
    correct_answer = Column(String(500), default=None)  # For MCQ correct answer
    marks = Column(Integer, nullable=False)
    negative_marks = Column(DECIMAL(5, 2), default=0.00)
    tags = Column(JSON, default=None)  # Array of tags
    created_by = Column(String(36), ForeignKey('users.id', ondelete='SET NULL', onupdate='CASCADE'), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    creator = relationship("User", back_populates="questions_created", foreign_keys=[created_by])
    answers = relationship("Answer", back_populates="question", cascade="all, delete-orphan")
    
    # Constraints
    __table_args__ = (
        CheckConstraint('marks > 0', name='chk_marks_positive'),
        CheckConstraint('negative_marks >= 0', name='chk_negative_marks_non_negative'),
    )
    
    def __repr__(self):
        return f"<Question(id={self.id}, type={self.question_type}, subject={self.subject})>"
