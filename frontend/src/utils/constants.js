// App-wide constants

export const SUBJECTS = [
  'React',
  'JavaScript',
  'CSS',
  'HTML',
  'Web Development',
  'Node.js',
  'Python',
  'Full Stack',
  'Data Structures',
  'Algorithms',
  'Database'
];

export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' }
];

export const QUESTION_TYPES = [
  { value: 'mcq', label: 'Multiple Choice' },
  { value: 'descriptive', label: 'Descriptive' }
];

export const EXAM_STATUS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' }
];

export const GRADE_THRESHOLDS = {
  'A+': 90,
  'A': 80,
  'B': 70,
  'C': 60,
  'D': 50,
  'F': 0
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  
  // Admin routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_QUESTIONS: '/admin/questions',
  ADMIN_EXAMS: '/admin/exams',
  ADMIN_RESULTS: '/admin/results',
  ADMIN_ANALYTICS: '/admin/analytics',
  
  // Student routes
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_EXAMS: '/student/exams',
  STUDENT_ATTEMPT: '/student/exam/:examId',
  STUDENT_RESULTS: '/student/results',
  STUDENT_PERFORMANCE: '/student/performance'
};
