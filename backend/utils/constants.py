# JWT Configuration
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Password Configuration
PASSWORD_MIN_LENGTH = 6

# Grade Thresholds
GRADE_THRESHOLDS = {
    'A': 90,
    'B': 75,
    'C': 60,
    'D': 50,
    'F': 0
}

# User Roles
USER_ROLES = ['admin', 'student']

# Question Types
QUESTION_TYPES = ['mcq', 'descriptive']

# Difficulty Levels
DIFFICULTY_LEVELS = ['easy', 'medium', 'hard']

# Exam Status
EXAM_STATUS = ['draft', 'published', 'closed']

# Attempt Status
ATTEMPT_STATUS = ['in_progress', 'submitted', 'auto_submitted']

# Pass Status
PASS_STATUS = ['pass', 'fail']
