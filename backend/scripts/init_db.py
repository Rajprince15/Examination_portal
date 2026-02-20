#!/usr/bin/env python3
"""
Database Initialization Script
Creates all tables and optionally seeds with sample data
"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from config.database import engine, Base, SessionLocal
from models import User, Question, Exam, ExamAttempt, Answer, Result
import uuid
from datetime import datetime
from passlib.hash import bcrypt

def create_tables():
    """Create all tables in the database"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ All tables created successfully!")

def seed_sample_data():
    """Seed database with sample data"""
    print("Seeding sample data...")
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_users = db.query(User).count()
        if existing_users > 0:
            print("⚠️  Database already contains data. Skipping seed.")
            return
        
        # Hash password for sample users
        password_hash = bcrypt.hash("admin123")
        
        # Create admin user
        admin = User(
            id="admin-1",
            email="admin@example.com",
            password_hash=password_hash,
            full_name="Admin User",
            role="admin",
            is_active=True
        )
        db.add(admin)
        
        # Create student users
        student1 = User(
            id="student-1",
            email="student@example.com",
            password_hash=bcrypt.hash("student123"),
            full_name="John Doe",
            role="student",
            is_active=True
        )
        db.add(student1)
        
        student2 = User(
            id="student-2",
            email="jane@example.com",
            password_hash=bcrypt.hash("student123"),
            full_name="Jane Smith",
            role="student",
            is_active=True
        )
        db.add(student2)
        
        db.commit()
        print("✅ Sample users created!")
        print("   - Admin: admin@example.com / admin123")
        print("   - Student: student@example.com / student123")
        print("   - Student: jane@example.com / student123")
        
    except Exception as e:
        print(f"❌ Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

def verify_tables():
    """Verify that all tables exist"""
    print("Verifying tables...")
    from sqlalchemy import inspect
    
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    
    expected_tables = [
        'users', 'questions', 'exams', 
        'exam_attempts', 'answers', 'results'
    ]
    
    print(f"Found {len(tables)} tables:")
    for table in tables:
        status = "✅" if table in expected_tables else "⚠️"
        print(f"  {status} {table}")
    
    missing = set(expected_tables) - set(tables)
    if missing:
        print(f"❌ Missing tables: {missing}")
    else:
        print("✅ All expected tables exist!")

def test_connection():
    """Test database connection"""
    print("Testing database connection...")
    try:
        from sqlalchemy import text
        db = SessionLocal()
        # Try a simple query
        result = db.execute(text("SELECT 1")).scalar()
        db.close()
        print("✅ Database connection successful!")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

def main():
    """Main function"""
    print("=" * 60)
    print("EXAMINATION PORTAL - DATABASE INITIALIZATION")
    print("=" * 60)
    
    # Test connection first
    if not test_connection():
        print("❌ Please check your database configuration in .env file")
        sys.exit(1)
    
    # Create tables
    create_tables()
    
    # Verify tables
    verify_tables()
    
    # Seed sample data
    seed_sample_data()
    
    print("" + "=" * 60)
    print("✅ Database initialization complete!")
    print("=" * 60)
    print("You can now start the backend server:")
    print("  cd /app/backend")
    print("  python server.py")
    print("Or use supervisor:")
    print("  sudo supervisorctl restart backend")

if __name__ == "__main__":
    main()
