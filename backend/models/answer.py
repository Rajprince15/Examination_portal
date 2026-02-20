from sqlalchemy import Column, String, Text, Boolean, DECIMAL, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.database import Base

class Answer(Base):
    __tablename__ = "answers"
    
    id = Column(String(36), primary_key=True, index=True)
    attempt_id = Column(String(36), ForeignKey('exam_attempts.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    question_id = Column(String(36), ForeignKey('questions.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    student_answer = Column(Text, default=None)
    is_correct = Column(Boolean, default=None, index=True)  # NULL for descriptive questions
    marks_obtained = Column(DECIMAL(5, 2), default=None)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    attempt = relationship("ExamAttempt", back_populates="answers")
    question = relationship("Question", back_populates="answers")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('attempt_id', 'question_id', name='unique_attempt_question'),
    )
    
    def __repr__(self):
        return f"<Answer(id={self.id}, attempt_id={self.attempt_id}, question_id={self.question_id})>"
