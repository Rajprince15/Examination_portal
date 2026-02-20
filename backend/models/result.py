from sqlalchemy import Column, String, Integer, DECIMAL, Enum, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from config.database import Base
import enum

class PassStatus(str, enum.Enum):
    pass_status = "pass"
    fail = "fail"

class Result(Base):
    __tablename__ = "results"
    
    id = Column(String(36), primary_key=True, index=True)
    attempt_id = Column(String(36), ForeignKey('exam_attempts.id', ondelete='CASCADE', onupdate='CASCADE'), unique=True, nullable=False)
    student_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    exam_id = Column(String(36), ForeignKey('exams.id', ondelete='CASCADE', onupdate='CASCADE'), nullable=False, index=True)
    total_marks = Column(Integer, nullable=False)
    marks_obtained = Column(DECIMAL(5, 2), nullable=False)
    percentage = Column(DECIMAL(5, 2), nullable=False)
    grade = Column(String(2), nullable=False)
    pass_status = Column(Enum('pass', 'fail', name='pass_status'), nullable=False, index=True)
    evaluated_at = Column(DateTime, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    attempt = relationship("ExamAttempt", back_populates="result")
    student = relationship("User", back_populates="results", foreign_keys=[student_id])
    exam = relationship("Exam", back_populates="results")
    
    # Constraints
    __table_args__ = (
        CheckConstraint('marks_obtained >= 0', name='chk_marks_non_negative'),
        CheckConstraint('percentage >= 0 AND percentage <= 100', name='chk_percentage_valid'),
        CheckConstraint("grade IN ('A', 'B', 'C', 'D', 'F')", name='chk_grade_valid'),
    )
    
    def __repr__(self):
        return f"<Result(id={self.id}, student_id={self.student_id}, exam_id={self.exam_id}, grade={self.grade})>"
