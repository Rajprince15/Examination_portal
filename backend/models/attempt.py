from sqlalchemy import Column, String, Integer, DateTime, JSON, Enum, ForeignKey, CheckConstraint, UniqueConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.database import Base
import enum

class AttemptStatus(str, enum.Enum):
    in_progress = "in_progress"
    submitted = "submitted"
    auto_submitted = "auto_submitted"

class ExamAttempt(Base):
    __tablename__ = "exam_attempts"
    
    id = Column(String(36), primary_key=True, index=True)
    exam_id = Column(String(36), ForeignKey('exams.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    attempt_number = Column(Integer, nullable=False)
    start_time = Column(DateTime, nullable=False, index=True)
    end_time = Column(DateTime, default=None)
    time_taken_seconds = Column(Integer, default=None)
    status = Column(Enum('in_progress', 'submitted', 'auto_submitted', name='attempt_status'), default='in_progress', index=True)
    randomized_question_order = Column(JSON, nullable=False)  # Array of question IDs in order
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    exam = relationship("Exam", back_populates="exam_attempts")
    student = relationship("User", back_populates="exam_attempts", foreign_keys=[student_id])
    answers = relationship("Answer", back_populates="attempt", cascade="all, delete-orphan")
    result = relationship("Result", back_populates="attempt", uselist=False)
    
    # Constraints
    __table_args__ = (
        CheckConstraint('attempt_number > 0', name='chk_attempt_number_positive'),
        CheckConstraint('time_taken_seconds IS NULL OR time_taken_seconds >= 0', name='chk_time_taken_positive'),
        CheckConstraint('end_time IS NULL OR end_time >= start_time', name='chk_end_after_start'),
        UniqueConstraint('exam_id', 'student_id', 'attempt_number', name='unique_exam_student_attempt'),
    )
    
    def __repr__(self):
        return f"<ExamAttempt(id={self.id}, exam_id={self.exam_id}, student_id={self.student_id}, attempt={self.attempt_number})>"
