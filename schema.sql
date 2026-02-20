-- ============================================
-- ADVANCED ONLINE EXAMINATION PORTAL
-- MySQL 8.0 Database Schema
-- ============================================

-- Drop existing database if exists (BE CAREFUL IN PRODUCTION!)
-- DROP DATABASE IF EXISTS exam_portal;

-- Create database
CREATE DATABASE IF NOT EXISTS exam_portal
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE exam_portal;

-- ============================================
-- TABLE 1: users
-- Stores user accounts (admin and students)
-- ============================================

DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for user',
    email VARCHAR(255) NOT NULL UNIQUE COMMENT 'User email (unique)',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
    full_name VARCHAR(255) NOT NULL COMMENT 'User full name',
    role ENUM('admin', 'student') NOT NULL COMMENT 'User role',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Account status',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Account creation time',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
    
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User accounts';

-- ============================================
-- TABLE 2: questions
-- Stores question bank (MCQ and Descriptive)
-- ============================================

DROP TABLE IF EXISTS questions;

CREATE TABLE questions (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for question',
    question_text TEXT NOT NULL COMMENT 'Question content',
    question_type ENUM('mcq', 'descriptive') NOT NULL COMMENT 'Question type',
    subject VARCHAR(100) NOT NULL COMMENT 'Subject/Topic',
    difficulty ENUM('easy', 'medium', 'hard') NOT NULL COMMENT 'Difficulty level',
    options JSON DEFAULT NULL COMMENT 'MCQ options (array of strings)',
    correct_answer VARCHAR(500) DEFAULT NULL COMMENT 'Correct answer for MCQ',
    marks INT NOT NULL COMMENT 'Marks for correct answer',
    negative_marks DECIMAL(5,2) DEFAULT 0.00 COMMENT 'Marks to deduct for wrong answer',
    tags JSON DEFAULT NULL COMMENT 'Tags for categorization (array)',
    created_by VARCHAR(36) DEFAULT NULL COMMENT 'Admin who created this',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Question creation time',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
    
    INDEX idx_subject (subject),
    INDEX idx_difficulty (difficulty),
    INDEX idx_question_type (question_type),
    INDEX idx_created_by (created_by),
    
    CONSTRAINT fk_question_creator 
        FOREIGN KEY (created_by) 
        REFERENCES users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    CONSTRAINT chk_marks_positive 
        CHECK (marks > 0),
    
    CONSTRAINT chk_negative_marks_non_negative 
        CHECK (negative_marks >= 0),
    
    CONSTRAINT chk_mcq_has_options 
        CHECK (
            question_type = 'descriptive' OR 
            (question_type = 'mcq' AND options IS NOT NULL AND correct_answer IS NOT NULL)
        )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Question bank';

-- ============================================
-- TABLE 3: exams
-- Stores exam configurations
-- ============================================

DROP TABLE IF EXISTS exams;

CREATE TABLE exams (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for exam',
    title VARCHAR(255) NOT NULL COMMENT 'Exam title',
    description TEXT DEFAULT NULL COMMENT 'Exam description',
    subject VARCHAR(100) NOT NULL COMMENT 'Exam subject',
    duration_minutes INT NOT NULL COMMENT 'Exam duration in minutes',
    total_marks INT NOT NULL COMMENT 'Total marks',
    passing_marks INT NOT NULL COMMENT 'Minimum marks to pass',
    negative_marking_enabled BOOLEAN DEFAULT FALSE COMMENT 'Enable negative marking',
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft' COMMENT 'Exam status',
    start_date DATETIME DEFAULT NULL COMMENT 'Exam start date (optional)',
    end_date DATETIME DEFAULT NULL COMMENT 'Exam end date (optional)',
    max_attempts INT DEFAULT 1 COMMENT 'Maximum attempts allowed per student',
    randomize_questions BOOLEAN DEFAULT TRUE COMMENT 'Randomize question order',
    question_ids JSON NOT NULL COMMENT 'Array of question IDs in exam',
    created_by VARCHAR(36) DEFAULT NULL COMMENT 'Admin who created this',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Exam creation time',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
    
    INDEX idx_status (status),
    INDEX idx_subject (subject),
    INDEX idx_created_by (created_by),
    INDEX idx_start_date (start_date),
    INDEX idx_end_date (end_date),
    
    CONSTRAINT fk_exam_creator 
        FOREIGN KEY (created_by) 
        REFERENCES users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    CONSTRAINT chk_duration_positive 
        CHECK (duration_minutes > 0),
    
    CONSTRAINT chk_passing_marks_valid 
        CHECK (passing_marks >= 0 AND passing_marks <= total_marks),
    
    CONSTRAINT chk_max_attempts_positive 
        CHECK (max_attempts > 0),
    
    CONSTRAINT chk_dates_valid 
        CHECK (start_date IS NULL OR end_date IS NULL OR start_date < end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Exam configurations';

-- ============================================
-- TABLE 4: exam_attempts
-- Stores student exam attempts
-- ============================================

DROP TABLE IF EXISTS exam_attempts;

CREATE TABLE exam_attempts (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for attempt',
    exam_id VARCHAR(36) NOT NULL COMMENT 'Reference to exam',
    student_id VARCHAR(36) NOT NULL COMMENT 'Reference to student',
    attempt_number INT NOT NULL COMMENT 'Attempt number (1, 2, 3...)',
    start_time DATETIME NOT NULL COMMENT 'When attempt started',
    end_time DATETIME DEFAULT NULL COMMENT 'When attempt ended',
    time_taken_seconds INT DEFAULT NULL COMMENT 'Total time taken in seconds',
    status ENUM('in_progress', 'submitted', 'auto_submitted') DEFAULT 'in_progress' COMMENT 'Attempt status',
    randomized_question_order JSON NOT NULL COMMENT 'Question order for this attempt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation time',
    
    INDEX idx_exam_id (exam_id),
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    INDEX idx_start_time (start_time),
    INDEX idx_exam_student (exam_id, student_id),
    
    CONSTRAINT fk_attempt_exam 
        FOREIGN KEY (exam_id) 
        REFERENCES exams(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_attempt_student 
        FOREIGN KEY (student_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT chk_attempt_number_positive 
        CHECK (attempt_number > 0),
    
    CONSTRAINT chk_time_taken_positive 
        CHECK (time_taken_seconds IS NULL OR time_taken_seconds >= 0),
    
    CONSTRAINT chk_end_after_start 
        CHECK (end_time IS NULL OR end_time >= start_time),
    
    UNIQUE KEY unique_exam_student_attempt (exam_id, student_id, attempt_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Student exam attempts';

-- ============================================
-- TABLE 5: answers
-- Stores student answers for each question
-- ============================================

DROP TABLE IF EXISTS answers;

CREATE TABLE answers (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for answer',
    attempt_id VARCHAR(36) NOT NULL COMMENT 'Reference to exam attempt',
    question_id VARCHAR(36) NOT NULL COMMENT 'Reference to question',
    student_answer TEXT DEFAULT NULL COMMENT 'Student answer',
    is_correct BOOLEAN DEFAULT NULL COMMENT 'Whether answer is correct (NULL for descriptive)',
    marks_obtained DECIMAL(5,2) DEFAULT NULL COMMENT 'Marks obtained',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Answer submission time',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
    
    INDEX idx_attempt_id (attempt_id),
    INDEX idx_question_id (question_id),
    INDEX idx_is_correct (is_correct),
    
    CONSTRAINT fk_answer_attempt 
        FOREIGN KEY (attempt_id) 
        REFERENCES exam_attempts(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_answer_question 
        FOREIGN KEY (question_id) 
        REFERENCES questions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    UNIQUE KEY unique_attempt_question (attempt_id, question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Student answers';

-- ============================================
-- TABLE 6: results
-- Stores evaluation results for exam attempts
-- ============================================

DROP TABLE IF EXISTS results;

CREATE TABLE results (
    id VARCHAR(36) PRIMARY KEY COMMENT 'UUID for result',
    attempt_id VARCHAR(36) NOT NULL UNIQUE COMMENT 'Reference to exam attempt (one-to-one)',
    student_id VARCHAR(36) NOT NULL COMMENT 'Reference to student',
    exam_id VARCHAR(36) NOT NULL COMMENT 'Reference to exam',
    total_marks INT NOT NULL COMMENT 'Total marks of exam',
    marks_obtained DECIMAL(5,2) NOT NULL COMMENT 'Marks obtained by student',
    percentage DECIMAL(5,2) NOT NULL COMMENT 'Percentage score',
    grade VARCHAR(2) NOT NULL COMMENT 'Grade (A/B/C/D/F)',
    pass_status ENUM('pass', 'fail') NOT NULL COMMENT 'Pass or fail status',
    evaluated_at DATETIME NOT NULL COMMENT 'When result was evaluated',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation time',
    
    INDEX idx_student_id (student_id),
    INDEX idx_exam_id (exam_id),
    INDEX idx_pass_status (pass_status),
    INDEX idx_evaluated_at (evaluated_at),
    INDEX idx_student_exam (student_id, exam_id),
    
    CONSTRAINT fk_result_attempt 
        FOREIGN KEY (attempt_id) 
        REFERENCES exam_attempts(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_result_student 
        FOREIGN KEY (student_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_result_exam 
        FOREIGN KEY (exam_id) 
        REFERENCES exams(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT chk_marks_non_negative 
        CHECK (marks_obtained >= 0),
    
    CONSTRAINT chk_percentage_valid 
        CHECK (percentage >= 0 AND percentage <= 100),
    
    CONSTRAINT chk_grade_valid 
        CHECK (grade IN ('A', 'B', 'C', 'D', 'F'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Exam results';

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Insert sample admin user
-- Password: admin123 (hashed with bcrypt)
INSERT INTO users (id, email, password_hash, full_name, role, is_active) VALUES
('admin-1', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5jtJ3Z.F8nkqG', 'Admin User', 'admin', TRUE);

-- Insert sample student users
-- Password: student123 (hashed with bcrypt)
INSERT INTO users (id, email, password_hash, full_name, role, is_active) VALUES
('student-1', 'student@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5jtJ3Z.F8nkqG', 'John Doe', 'student', TRUE),
('student-2', 'jane@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5jtJ3Z.F8nkqG', 'Jane Smith', 'student', TRUE),
('student-3', 'bob@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5jtJ3Z.F8nkqG', 'Bob Johnson', 'student', TRUE);

-- Insert sample MCQ questions
INSERT INTO questions (id, question_text, question_type, subject, difficulty, options, correct_answer, marks, negative_marks, tags, created_by) VALUES
('q1', 'What is React?', 'mcq', 'React', 'easy', 
    JSON_ARRAY('A Library', 'A Framework', 'A Language', 'An IDE'), 
    'A Library', 2, 0.5, 
    JSON_ARRAY('react', 'basics', 'frontend'), 
    'admin-1'),
    
('q2', 'Which hook is used for side effects in React?', 'mcq', 'React', 'medium',
    JSON_ARRAY('useState', 'useEffect', 'useContext', 'useMemo'),
    'useEffect', 2, 0.5,
    JSON_ARRAY('react', 'hooks', 'useEffect'),
    'admin-1'),
    
('q3', 'What does JSX stand for?', 'mcq', 'React', 'easy',
    JSON_ARRAY('JavaScript XML', 'JavaScript Extension', 'Java XML', 'JSON XML'),
    'JavaScript XML', 2, 0.5,
    JSON_ARRAY('react', 'jsx', 'basics'),
    'admin-1'),
    
('q4', 'Which method is used to update state in React?', 'mcq', 'React', 'medium',
    JSON_ARRAY('updateState()', 'setState()', 'changeState()', 'modifyState()'),
    'setState()', 2, 0.5,
    JSON_ARRAY('react', 'state', 'hooks'),
    'admin-1');

-- Insert sample descriptive question
INSERT INTO questions (id, question_text, question_type, subject, difficulty, options, correct_answer, marks, negative_marks, tags, created_by) VALUES
('q5', 'Explain the concept of Virtual DOM in React and how it improves performance.', 'descriptive', 'React', 'medium',
    NULL, NULL, 5, 0,
    JSON_ARRAY('react', 'virtual-dom', 'performance'),
    'admin-1');

-- Insert sample exam
INSERT INTO exams (id, title, description, subject, duration_minutes, total_marks, passing_marks, negative_marking_enabled, status, max_attempts, randomize_questions, question_ids, created_by) VALUES
('exam-1', 'React Fundamentals Test', 'Basic concepts of React including components, hooks, and JSX', 'React', 60, 13, 7, TRUE, 'published', 2, TRUE,
    JSON_ARRAY('q1', 'q2', 'q3', 'q4', 'q5'),
    'admin-1');

-- Insert sample exam attempt
INSERT INTO exam_attempts (id, exam_id, student_id, attempt_number, start_time, end_time, time_taken_seconds, status, randomized_question_order) VALUES
('attempt-1', 'exam-1', 'student-1', 1, '2024-02-15 10:00:00', '2024-02-15 10:45:00', 2700, 'submitted',
    JSON_ARRAY('q1', 'q3', 'q2', 'q4', 'q5'));

-- Insert sample answers
INSERT INTO answers (id, attempt_id, question_id, student_answer, is_correct, marks_obtained) VALUES
('ans-1', 'attempt-1', 'q1', 'A Library', TRUE, 2.00),
('ans-2', 'attempt-1', 'q2', 'useState', FALSE, -0.50),
('ans-3', 'attempt-1', 'q3', 'JavaScript XML', TRUE, 2.00),
('ans-4', 'attempt-1', 'q4', 'setState()', TRUE, 2.00),
('ans-5', 'attempt-1', 'q5', 'Virtual DOM is a lightweight copy of the actual DOM...', NULL, 4.00);

-- Insert sample result
INSERT INTO results (id, attempt_id, student_id, exam_id, total_marks, marks_obtained, percentage, grade, pass_status, evaluated_at) VALUES
('result-1', 'attempt-1', 'student-1', 'exam-1', 13, 9.50, 73.08, 'B', 'pass', '2024-02-15 10:46:00');

-- ============================================
-- VIEWS (Optional - for easier queries)
-- ============================================

-- View: Student Results Summary
CREATE OR REPLACE VIEW view_student_results AS
SELECT 
    r.id AS result_id,
    u.id AS student_id,
    u.full_name AS student_name,
    u.email AS student_email,
    e.id AS exam_id,
    e.title AS exam_title,
    e.subject AS exam_subject,
    r.marks_obtained,
    r.total_marks,
    r.percentage,
    r.grade,
    r.pass_status,
    r.evaluated_at,
    ea.attempt_number,
    ea.time_taken_seconds
FROM results r
JOIN users u ON r.student_id = u.id
JOIN exams e ON r.exam_id = e.id
JOIN exam_attempts ea ON r.attempt_id = ea.id
ORDER BY r.evaluated_at DESC;

-- View: Exam Statistics
CREATE OR REPLACE VIEW view_exam_statistics AS
SELECT 
    e.id AS exam_id,
    e.title AS exam_title,
    e.subject,
    e.status,
    COUNT(DISTINCT ea.id) AS total_attempts,
    COUNT(DISTINCT ea.student_id) AS unique_students,
    AVG(r.marks_obtained) AS average_marks,
    MAX(r.marks_obtained) AS highest_marks,
    MIN(r.marks_obtained) AS lowest_marks,
    AVG(r.percentage) AS average_percentage,
    SUM(CASE WHEN r.pass_status = 'pass' THEN 1 ELSE 0 END) AS total_passed,
    SUM(CASE WHEN r.pass_status = 'fail' THEN 1 ELSE 0 END) AS total_failed,
    ROUND(SUM(CASE WHEN r.pass_status = 'pass' THEN 1 ELSE 0 END) * 100.0 / COUNT(r.id), 2) AS pass_percentage
FROM exams e
LEFT JOIN exam_attempts ea ON e.id = ea.exam_id AND ea.status IN ('submitted', 'auto_submitted')
LEFT JOIN results r ON ea.id = r.attempt_id
GROUP BY e.id, e.title, e.subject, e.status;

-- View: Question Performance Analysis
CREATE OR REPLACE VIEW view_question_performance AS
SELECT 
    q.id AS question_id,
    q.question_text,
    q.question_type,
    q.subject,
    q.difficulty,
    q.marks,
    COUNT(a.id) AS total_attempts,
    SUM(CASE WHEN a.is_correct = TRUE THEN 1 ELSE 0 END) AS correct_answers,
    SUM(CASE WHEN a.is_correct = FALSE THEN 1 ELSE 0 END) AS incorrect_answers,
    SUM(CASE WHEN a.student_answer IS NULL THEN 1 ELSE 0 END) AS unanswered,
    ROUND(SUM(CASE WHEN a.is_correct = TRUE THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(a.id), 0), 2) AS accuracy_percentage
FROM questions q
LEFT JOIN answers a ON q.id = a.question_id
GROUP BY q.id, q.question_text, q.question_type, q.subject, q.difficulty, q.marks
ORDER BY accuracy_percentage ASC;

-- View: Student Performance Summary
CREATE OR REPLACE VIEW view_student_performance AS
SELECT 
    u.id AS student_id,
    u.full_name AS student_name,
    u.email AS student_email,
    COUNT(DISTINCT ea.exam_id) AS total_exams_attempted,
    COUNT(r.id) AS total_attempts,
    AVG(r.percentage) AS average_percentage,
    MAX(r.percentage) AS highest_percentage,
    MIN(r.percentage) AS lowest_percentage,
    SUM(CASE WHEN r.pass_status = 'pass' THEN 1 ELSE 0 END) AS exams_passed,
    SUM(CASE WHEN r.pass_status = 'fail' THEN 1 ELSE 0 END) AS exams_failed,
    ROUND(SUM(CASE WHEN r.pass_status = 'pass' THEN 1 ELSE 0 END) * 100.0 / NULLIF(COUNT(r.id), 0), 2) AS pass_rate
FROM users u
JOIN exam_attempts ea ON u.id = ea.student_id AND ea.status IN ('submitted', 'auto_submitted')
JOIN results r ON ea.id = r.attempt_id
WHERE u.role = 'student'
GROUP BY u.id, u.full_name, u.email
ORDER BY average_percentage DESC;

-- ============================================
-- STORED PROCEDURES (Optional - for common operations)
-- ============================================

DELIMITER //

-- Procedure: Get Student Attempts for Exam
CREATE PROCEDURE sp_get_student_attempts_for_exam(
    IN p_student_id VARCHAR(36),
    IN p_exam_id VARCHAR(36)
)
BEGIN
    SELECT COUNT(*) AS attempt_count
    FROM exam_attempts
    WHERE student_id = p_student_id 
      AND exam_id = p_exam_id 
      AND status IN ('submitted', 'auto_submitted');
END //

-- Procedure: Check if Student Can Attempt Exam
CREATE PROCEDURE sp_can_student_attempt_exam(
    IN p_student_id VARCHAR(36),
    IN p_exam_id VARCHAR(36),
    OUT p_can_attempt BOOLEAN,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_exam_status VARCHAR(20);
    DECLARE v_max_attempts INT;
    DECLARE v_current_attempts INT;
    DECLARE v_start_date DATETIME;
    DECLARE v_end_date DATETIME;
    DECLARE v_now DATETIME;
    
    SET v_now = NOW();
    
    -- Get exam details
    SELECT status, max_attempts, start_date, end_date
    INTO v_exam_status, v_max_attempts, v_start_date, v_end_date
    FROM exams
    WHERE id = p_exam_id;
    
    -- Check if exam exists
    IF v_exam_status IS NULL THEN
        SET p_can_attempt = FALSE;
        SET p_message = 'Exam not found';
    -- Check if exam is published
    ELSEIF v_exam_status != 'published' THEN
        SET p_can_attempt = FALSE;
        SET p_message = 'Exam is not published';
    -- Check start date
    ELSEIF v_start_date IS NOT NULL AND v_now < v_start_date THEN
        SET p_can_attempt = FALSE;
        SET p_message = 'Exam has not started yet';
    -- Check end date
    ELSEIF v_end_date IS NOT NULL AND v_now > v_end_date THEN
        SET p_can_attempt = FALSE;
        SET p_message = 'Exam has ended';
    ELSE
        -- Check attempt count
        SELECT COUNT(*)
        INTO v_current_attempts
        FROM exam_attempts
        WHERE student_id = p_student_id 
          AND exam_id = p_exam_id 
          AND status IN ('submitted', 'auto_submitted');
        
        IF v_current_attempts >= v_max_attempts THEN
            SET p_can_attempt = FALSE;
            SET p_message = 'Maximum attempts reached';
        ELSE
            SET p_can_attempt = TRUE;
            SET p_message = 'Can attempt exam';
        END IF;
    END IF;
END //

-- Procedure: Calculate Grade from Percentage
CREATE PROCEDURE sp_calculate_grade(
    IN p_percentage DECIMAL(5,2),
    OUT p_grade VARCHAR(2)
)
BEGIN
    IF p_percentage >= 90 THEN
        SET p_grade = 'A';
    ELSEIF p_percentage >= 75 THEN
        SET p_grade = 'B';
    ELSEIF p_percentage >= 60 THEN
        SET p_grade = 'C';
    ELSEIF p_percentage >= 50 THEN
        SET p_grade = 'D';
    ELSE
        SET p_grade = 'F';
    END IF;
END //

DELIMITER ;

-- ============================================
-- TRIGGERS (Optional - for data validation)
-- ============================================

DELIMITER //

-- Trigger: Validate exam before insert/update
CREATE TRIGGER trg_exam_validation
BEFORE INSERT ON exams
FOR EACH ROW
BEGIN
    -- Ensure total_marks matches sum of question marks
    -- This is a placeholder - actual validation would require joining with questions
    IF NEW.total_marks < NEW.passing_marks THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Total marks must be greater than or equal to passing marks';
    END IF;
END //

-- Trigger: Auto-calculate percentage when result is inserted
CREATE TRIGGER trg_result_calculate_percentage
BEFORE INSERT ON results
FOR EACH ROW
BEGIN
    SET NEW.percentage = ROUND((NEW.marks_obtained / NEW.total_marks) * 100, 2);
END //

DELIMITER ;

-- ============================================
-- INDEXES FOR PERFORMANCE (Already created above, but listed here for reference)
-- ============================================

-- Users table indexes
-- idx_email, idx_role, idx_is_active

-- Questions table indexes
-- idx_subject, idx_difficulty, idx_question_type, idx_created_by

-- Exams table indexes
-- idx_status, idx_subject, idx_created_by, idx_start_date, idx_end_date

-- Exam_attempts table indexes
-- idx_exam_id, idx_student_id, idx_status, idx_start_time, idx_exam_student

-- Answers table indexes
-- idx_attempt_id, idx_question_id, idx_is_correct

-- Results table indexes
-- idx_student_id, idx_exam_id, idx_pass_status, idx_evaluated_at, idx_student_exam

-- ============================================
-- GRANT PERMISSIONS (Adjust as needed)
-- ============================================

-- Create application user (optional)
-- CREATE USER IF NOT EXISTS 'exam_app'@'localhost' IDENTIFIED BY 'secure_password';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON exam_portal.* TO 'exam_app'@'localhost';
-- FLUSH PRIVILEGES;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all tables
SELECT TABLE_NAME, TABLE_ROWS, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'exam_portal';

-- Check all foreign keys
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'exam_portal'
  AND REFERENCED_TABLE_NAME IS NOT NULL;

-- Check all indexes
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS COLUMNS
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'exam_portal'
GROUP BY TABLE_NAME, INDEX_NAME;

-- ============================================
-- END OF SCHEMA
-- ============================================

-- Display success message
SELECT 'Database schema created successfully!' AS Status;
SELECT 'Sample data inserted successfully!' AS Status;
SELECT 'Views created successfully!' AS Status;
SELECT 'Stored procedures created successfully!' AS Status;
SELECT 'Database is ready to use!' AS Status;
