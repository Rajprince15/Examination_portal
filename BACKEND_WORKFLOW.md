# 🚀 BACKEND DEVELOPMENT WORKFLOW
## Advanced Online Examination Portal - Backend Implementation

---

## 📋 OVERVIEW
This document outlines the complete backend development workflow for the Online Examination Portal. The backend is built using **FastAPI**, **MySQL**, and follows a layered architecture pattern. Each phase is designed to take **5-6 credits** and can be developed incrementally.

**⚠️ IMPORTANT:** The frontend is designed to work independently using mock data. Backend development can start after frontend is complete.

---

## 🏗️ ARCHITECTURE LAYERS

```
┌─────────────────────────────────────┐
│         Routes Layer                │  ← HTTP Endpoints
├─────────────────────────────────────┤
│       Controllers Layer             │  ← Request/Response Handling
├─────────────────────────────────────┤
│        Services Layer               │  ← Business Logic
├─────────────────────────────────────┤
│         Models Layer                │  ← Data Schemas (Pydantic)
├─────────────────────────────────────┤
│      Database Layer (MySQL)         │  ← Data Persistence
└─────────────────────────────────────┘
```

---

## 📁 FOLDER STRUCTURE

```
/app/backend/
├── server.py                  # Main FastAPI application
├── requirements.txt           # Python dependencies
├── .env                       # Environment variables
├── config/
│   ├── __init__.py
│   ├── database.py           # MySQL connection
│   └── settings.py           # App configuration
├── models/
│   ├── __init__.py
│   ├── user.py               # User model
│   ├── question.py           # Question model
│   ├── exam.py               # Exam model
│   ├── attempt.py            # Exam attempt model
│   └── result.py             # Result model
├── routes/
│   ├── __init__.py
│   ├── auth.py               # Authentication routes
│   ├── users.py              # User management routes
│   ├── questions.py          # Question bank routes
│   ├── exams.py              # Exam management routes
│   ├── attempts.py           # Exam attempt routes
│   └── results.py            # Results & analytics routes
├── controllers/
│   ├── __init__.py
│   ├── auth_controller.py
│   ├── user_controller.py
│   ├── question_controller.py
│   ├── exam_controller.py
│   ├── attempt_controller.py
│   └── result_controller.py
├── services/
│   ├── __init__.py
│   ├── auth_service.py       # Authentication logic
│   ├── user_service.py
│   ├── question_service.py   # Question bank logic
│   ├── exam_service.py       # Exam creation logic
│   ├── attempt_service.py    # Exam attempt logic
│   ├── evaluation_service.py # Auto evaluation engine
│   └── analytics_service.py  # Analytics & reporting
├── middleware/
│   ├── __init__.py
│   ├── auth_middleware.py    # JWT verification
│   ├── role_middleware.py    # Role-based access
│   └── error_handler.py      # Global error handling
├── utils/
│   ├── __init__.py
│   ├── security.py           # Password hashing, JWT
│   ├── validators.py         # Input validation
│   ├── constants.py          # App constants
│   └── helpers.py            # Helper functions
└── tests/
    ├── __init__.py
    ├── test_auth.py
    ├── test_questions.py
    ├── test_exams.py
    └── test_evaluation.py
```

---

## 🎯 DEVELOPMENT PHASES

---

### **PHASE 1: Foundation Setup & MySQL Database Schema Design** ⚙️
**Credits: 5-6 | Priority: CRITICAL**

#### 🎯 Objectives:
- Set up project structure
- Design and implement MySQL schemas
- Configure database connections
- Set up environment variables
- Create database tables with proper relationships

#### 📦 Tasks:

1. **Project Structure Setup**
   - Create folder structure as per architecture
   - Set up `__init__.py` files for all modules
   - Configure imports and module exports

2. **Install MySQL Dependencies**
   ```bash
   pip install mysql-connector-python sqlalchemy pymysql aiomysql
   ```
   
   Update `requirements.txt`:
   ```
   fastapi==0.110.1
   uvicorn==0.25.0
   mysql-connector-python==8.3.0
   sqlalchemy==2.0.25
   pymysql==1.1.0
   aiomysql==0.2.0
   python-dotenv>=1.0.1
   pydantic>=2.6.4
   email-validator>=2.2.0
   pyjwt>=2.10.1
   bcrypt==4.1.3
   passlib>=1.7.4
   python-jose>=3.3.0
   python-multipart>=0.0.9
   ```

3. **Database Configuration** (`config/database.py`)
   ```python
   from sqlalchemy import create_engine
   from sqlalchemy.ext.declarative import declarative_base
   from sqlalchemy.orm import sessionmaker
   import os
   from dotenv import load_dotenv
   
   load_dotenv()
   
   MYSQL_USER = os.getenv("MYSQL_USER", "root")
   MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "password")
   MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
   MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
   MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "exam_portal")
   
   DATABASE_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"
   
   engine = create_engine(DATABASE_URL, echo=True)
   SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
   Base = declarative_base()
   
   def get_db():
       db = SessionLocal()
       try:
           yield db
       finally:
           db.close()
   ```

4. **MySQL Schema Design**
   
   **Create SQL Tables:**
   
   ```sql
   -- users table
   CREATE TABLE users (
       id VARCHAR(36) PRIMARY KEY,
       email VARCHAR(255) UNIQUE NOT NULL,
       password_hash VARCHAR(255) NOT NULL,
       full_name VARCHAR(255) NOT NULL,
       role ENUM('admin', 'student') NOT NULL,
       is_active BOOLEAN DEFAULT TRUE,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
       INDEX idx_email (email),
       INDEX idx_role (role)
   );
   
   -- questions table
   CREATE TABLE questions (
       id VARCHAR(36) PRIMARY KEY,
       question_text TEXT NOT NULL,
       question_type ENUM('mcq', 'descriptive') NOT NULL,
       subject VARCHAR(100) NOT NULL,
       difficulty ENUM('easy', 'medium', 'hard') NOT NULL,
       options JSON,  -- For MCQ options
       correct_answer VARCHAR(255),  -- For MCQ
       marks INT NOT NULL,
       negative_marks DECIMAL(5,2) DEFAULT 0.0,
       tags JSON,  -- Array of tags
       created_by VARCHAR(36),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
       FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
       INDEX idx_subject (subject),
       INDEX idx_difficulty (difficulty),
       INDEX idx_type (question_type)
   );
   
   -- exams table
   CREATE TABLE exams (
       id VARCHAR(36) PRIMARY KEY,
       title VARCHAR(255) NOT NULL,
       description TEXT,
       subject VARCHAR(100) NOT NULL,
       duration_minutes INT NOT NULL,
       total_marks INT NOT NULL,
       passing_marks INT NOT NULL,
       negative_marking_enabled BOOLEAN DEFAULT FALSE,
       status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
       start_date DATETIME,
       end_date DATETIME,
       max_attempts INT DEFAULT 1,
       randomize_questions BOOLEAN DEFAULT TRUE,
       question_ids JSON NOT NULL,  -- Array of question IDs
       created_by VARCHAR(36),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
       FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
       INDEX idx_status (status),
       INDEX idx_subject (subject)
   );
   
   -- exam_attempts table
   CREATE TABLE exam_attempts (
       id VARCHAR(36) PRIMARY KEY,
       exam_id VARCHAR(36) NOT NULL,
       student_id VARCHAR(36) NOT NULL,
       attempt_number INT NOT NULL,
       start_time DATETIME NOT NULL,
       end_time DATETIME,
       time_taken_seconds INT,
       status ENUM('in_progress', 'submitted', 'auto_submitted') DEFAULT 'in_progress',
       randomized_question_order JSON NOT NULL,  -- Array of question IDs in order
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
       FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
       INDEX idx_exam_id (exam_id),
       INDEX idx_student_id (student_id),
       INDEX idx_status (status)
   );
   
   -- answers table
   CREATE TABLE answers (
       id VARCHAR(36) PRIMARY KEY,
       attempt_id VARCHAR(36) NOT NULL,
       question_id VARCHAR(36) NOT NULL,
       student_answer TEXT,
       is_correct BOOLEAN,
       marks_obtained DECIMAL(5,2),
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
       FOREIGN KEY (attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE,
       FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
       INDEX idx_attempt_id (attempt_id),
       INDEX idx_question_id (question_id)
   );
   
   -- results table
   CREATE TABLE results (
       id VARCHAR(36) PRIMARY KEY,
       attempt_id VARCHAR(36) UNIQUE NOT NULL,
       student_id VARCHAR(36) NOT NULL,
       exam_id VARCHAR(36) NOT NULL,
       total_marks INT NOT NULL,
       marks_obtained DECIMAL(5,2) NOT NULL,
       percentage DECIMAL(5,2) NOT NULL,
       grade VARCHAR(2) NOT NULL,
       pass_status ENUM('pass', 'fail') NOT NULL,
       evaluated_at DATETIME NOT NULL,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE,
       FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
       FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
       INDEX idx_student_id (student_id),
       INDEX idx_exam_id (exam_id)
   );
   ```

5. **SQLAlchemy ORM Models** (Alternative to raw SQL)
   
   Create ORM models in respective files (`models/user.py`, etc.)
   ```python
   from sqlalchemy import Column, String, Boolean, DateTime, Enum, Integer, JSON, ForeignKey, DECIMAL, Text
   from sqlalchemy.sql import func
   from config.database import Base
   
   class User(Base):
       __tablename__ = "users"
       
       id = Column(String(36), primary_key=True)
       email = Column(String(255), unique=True, nullable=False, index=True)
       password_hash = Column(String(255), nullable=False)
       full_name = Column(String(255), nullable=False)
       role = Column(Enum('admin', 'student'), nullable=False, index=True)
       is_active = Column(Boolean, default=True)
       created_at = Column(DateTime(timezone=True), server_default=func.now())
       updated_at = Column(DateTime(timezone=True), onupdate=func.now())
   ```

6. **Environment Configuration**
   
   Update `.env`:
   ```
   # MySQL Configuration
   MYSQL_USER=root
   MYSQL_PASSWORD=your_password
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DATABASE=exam_portal
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-key-change-in-production
   JWT_ALGORITHM=HS256
   JWT_EXPIRATION_HOURS=24
   
   # CORS
   CORS_ORIGINS=http://localhost:3000,https://yourdomain.com
   ```

7. **Database Initialization Script** (`scripts/init_db.py`)
   ```python
   from config.database import engine, Base
   from models import user, question, exam, attempt, result
   
   def init_database():
       Base.metadata.create_all(bind=engine)
       print("Database tables created successfully!")
   
   if __name__ == "__main__":
       init_database()
   ```

#### ✅ Deliverables:
- Complete folder structure
- MySQL connection established
- All database tables created
- Indexes created
- SQLAlchemy ORM models defined
- Health check endpoint working

#### 🧪 Testing:
- Test MySQL connection
- Verify all tables are created
- Test database initialization script
- Verify indexes are in place

---

### **PHASE 2-8: Same as Previous (Authentication, Question Bank, Exams, Attempts, Evaluation, Analytics, Advanced Features)**

All remaining phases follow the same structure as the original document but use:
- **MySQL queries** instead of MongoDB queries
- **SQLAlchemy ORM** for database operations
- **Foreign key relationships** for data integrity
- **SQL transactions** for data consistency

**Key Differences from MongoDB:**

1. **Queries:**
   - MongoDB: `db.users.find({...})`
   - MySQL: `db.query(User).filter(...).all()`

2. **Relationships:**
   - Use SQLAlchemy relationships and foreign keys
   - Proper JOIN operations for complex queries

3. **JSON Fields:**
   - Use MySQL JSON column type for arrays (options, tags, question_ids)
   - Query using JSON functions

4. **Transactions:**
   - Use `db.begin()`, `db.commit()`, `db.rollback()`
   - Ensure ACID compliance

**All other phases (2-8) remain the same in structure with MySQL-specific implementations.**

---

## 🔧 MySQL-Specific Considerations

### JSON Fields
```python
# Storing arrays in MySQL
options = ['Option A', 'Option B', 'Option C', 'Option D']
question.options = json.dumps(options)

# Retrieving arrays
options = json.loads(question.options)
```

### Transactions
```python
from sqlalchemy.exc import SQLAlchemyError

try:
    db.begin()
    # Perform operations
    db.commit()
except SQLAlchemyError as e:
    db.rollback()
    raise e
```

### Pagination
```python
def get_questions(db, skip: int = 0, limit: int = 10):
    return db.query(Question).offset(skip).limit(limit).all()
```

### Complex Queries with Joins
```python
def get_student_results(db, student_id):
    return db.query(Result, Exam, ExamAttempt)\
        .join(Exam, Result.exam_id == Exam.id)\
        .join(ExamAttempt, Result.attempt_id == ExamAttempt.id)\
        .filter(Result.student_id == student_id)\
        .all()
```

---

## 📝 NOTES

- **Start backend development AFTER frontend is complete and tested with mock data**
- Use MySQL Workbench or phpMyAdmin for database management
- Regular database backups are essential
- Use connection pooling for better performance
- Monitor slow queries and optimize with indexes
- Follow MySQL best practices for security

---

**End of Backend Workflow Document**
