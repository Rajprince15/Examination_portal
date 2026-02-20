# 🎨 FRONTEND DEVELOPMENT WORKFLOW
## Advanced Online Examination Portal - Frontend Implementation

---

## 📋 OVERVIEW
This document outlines the complete frontend development workflow for the Online Examination Portal. The frontend is built using **React.js** with modern UI libraries, following **responsive design principles** and supporting **dark/light themes**. 

**🎯 IMPORTANT:** The frontend is designed to work **COMPLETELY INDEPENDENTLY** using mock data. This allows frontend development to be completed FIRST, before backend development begins.

**Toggle System:** An environment variable (`REACT_APP_USE_MOCK_DATA`) controls whether the app uses mock data or real backend APIs.

Each phase is designed to take **5-6 credits** and can be developed incrementally.

---

## 🔄 MOCK DATA SYSTEM

### Environment Variable Toggle
```env
# .env file
REACT_APP_BACKEND_URL=http://localhost:8001
REACT_APP_USE_MOCK_DATA=true   # Set to 'false' when backend is ready
```

### Service Layer Architecture
```
Frontend Component
    ↓
Service Function (decides mock vs real API)
    ↓
Mock Data (data.json) OR Real API (Axios)
```

---

## 📁 FOLDER STRUCTURE

```
/app/frontend/
├── public/
│   ├── index.html
│   ├── manifest.json            # PWA manifest for mobile
│   ├── mock-data/               # Mock data files
│   │   ├── users.json
│   │   ├── questions.json
│   │   ├── exams.json
│   │   ├── attempts.json
│   │   └── results.json
│   └── icons/                   # App icons
├── src/
│   ├── App.js                   # Main app component
│   ├── App.css                  # Global styles
│   ├── index.js                 # Entry point
│   ├── index.css                # Tailwind imports
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   │   ├── button.jsx
│   │   │   ├── card.jsx
│   │   │   ├── dialog.jsx
│   │   │   ├── input.jsx
│   │   │   ├── select.jsx
│   │   │   ├── table.jsx
│   │   │   ├── tabs.jsx
│   │   │   ├── toast.jsx
│   │   │   ├── progress.jsx
│   │   │   ├── badge.jsx
│   │   │   ├── dropdown-menu.jsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── Navbar.jsx       # Top navigation
│   │   │   ├── Sidebar.jsx      # Side navigation
│   │   │   ├── Footer.jsx       # Footer
│   │   │   └── Layout.jsx       # Main layout wrapper
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── common/
│   │   │   ├── Loader.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   ├── MockDataIndicator.jsx  # Shows if using mock data
│   │   │   └── ConfirmDialog.jsx
│   │   ├── admin/
│   │   │   ├── QuestionForm.jsx
│   │   │   ├── QuestionList.jsx
│   │   │   ├── ExamForm.jsx
│   │   │   ├── ExamList.jsx
│   │   │   ├── BulkUpload.jsx
│   │   │   └── AnalyticsDashboard.jsx
│   │   ├── student/
│   │   │   ├── ExamCard.jsx
│   │   │   ├── ExamList.jsx
│   │   │   ├── ExamAttempt.jsx
│   │   │   ├── QuestionCard.jsx
│   │   │   ├── Timer.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── PerformanceDashboard.jsx
│   │   └── charts/
│   │       ├── BarChart.jsx
│   │       ├── PieChart.jsx
│   │       ├── LineChart.jsx
│   │       └── RadarChart.jsx
│   ├── pages/
│   │   ├── Home.jsx             # Landing page
│   │   ├── Login.jsx            # Login page
│   │   ├── Register.jsx         # Registration page
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ManageQuestions.jsx
│   │   │   ├── ManageExams.jsx
│   │   │   ├── ViewResults.jsx
│   │   │   └── Analytics.jsx
│   │   ├── student/
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── AvailableExams.jsx
│   │   │   ├── AttemptExam.jsx
│   │   │   ├── MyResults.jsx
│   │   │   └── MyPerformance.jsx
│   │   └── NotFound.jsx         # 404 page
│   ├── context/
│   │   ├── AuthContext.jsx      # Authentication state
│   │   ├── ThemeContext.jsx     # Theme state (dark/light)
│   │   └── ExamContext.jsx      # Exam state management
│   ├── services/
│   │   ├── api.js               # Axios instance (real API)
│   │   ├── mockService.js       # Mock data service
│   │   ├── authService.js       # Auth API calls (with mock support)
│   │   ├── questionService.js   # Question API calls (with mock support)
│   │   ├── examService.js       # Exam API calls (with mock support)
│   │   ├── attemptService.js    # Attempt API calls (with mock support)
│   │   ├── resultService.js     # Result API calls (with mock support)
│   │   └── analyticsService.js  # Analytics API calls (with mock support)
│   ├── utils/
│   │   ├── helpers.js           # Utility functions
│   │   ├── constants.js         # App constants
│   │   ├── validators.js        # Form validation
│   │   └── formatters.js        # Date/time formatters
│   ├── hooks/
│   │   ├── useAuth.js           # Auth hook
│   │   ├── useTimer.js          # Timer hook
│   │   ├── useLocalStorage.js   # Local storage hook
│   │   └── useToast.js          # Toast notification hook
│   └── styles/
│       └── themes.css           # Theme variables
├── .env                         # Environment variables
├── package.json                 # Dependencies
├── tailwind.config.js           # Tailwind configuration
└── postcss.config.js            # PostCSS configuration
```

---

## 🎯 DEVELOPMENT PHASES

---

### **PHASE 1: Foundation Setup, UI Components & Mock Data System** 🎨
**Credits: 5-6 | Priority: CRITICAL**

#### 🎯 Objectives:
- Set up project structure
- Configure Tailwind CSS
- Set up shadcn/ui components
- Implement theme system (dark/light)
- **Create mock data system**
- **Set up toggle between mock and real API**

#### 📦 Tasks:

1. **Project Structure Setup**
   - Create folder structure as outlined above
   - Set up routing with React Router
   - Configure absolute imports (jsconfig.json already exists)

2. **Environment Configuration**
   
   Create/Update `.env`:
   ```env
   REACT_APP_BACKEND_URL=http://localhost:8001
   REACT_APP_USE_MOCK_DATA=true
   ```

3. **Create Mock Data Files**
   
   **`public/mock-data/users.json`:**
   ```json
   {
     "users": [
       {
         "id": "admin-1",
         "email": "admin@example.com",
         "password": "admin123",
         "full_name": "Admin User",
         "role": "admin",
         "created_at": "2024-01-01T00:00:00Z"
       },
       {
         "id": "student-1",
         "email": "student@example.com",
         "password": "student123",
         "full_name": "John Doe",
         "role": "student",
         "created_at": "2024-01-02T00:00:00Z"
       },
       {
         "id": "student-2",
         "email": "jane@example.com",
         "password": "student123",
         "full_name": "Jane Smith",
         "role": "student",
         "created_at": "2024-01-03T00:00:00Z"
       }
     ]
   }
   ```
   
   **`public/mock-data/questions.json`:**
   ```json
   {
     "questions": [
       {
         "id": "q1",
         "question_text": "What is React?",
         "question_type": "mcq",
         "subject": "React",
         "difficulty": "easy",
         "options": ["A Library", "A Framework", "A Language", "An IDE"],
         "correct_answer": "A Library",
         "marks": 2,
         "negative_marks": 0.5,
         "tags": ["react", "basics"],
         "created_by": "admin-1",
         "created_at": "2024-01-10T00:00:00Z"
       },
       {
         "id": "q2",
         "question_text": "Explain JSX in React.",
         "question_type": "descriptive",
         "subject": "React",
         "difficulty": "medium",
         "options": null,
         "correct_answer": null,
         "marks": 5,
         "negative_marks": 0,
         "tags": ["react", "jsx"],
         "created_by": "admin-1",
         "created_at": "2024-01-11T00:00:00Z"
       }
     ]
   }
   ```
   
   **`public/mock-data/exams.json`:**
   ```json
   {
     "exams": [
       {
         "id": "exam-1",
         "title": "React Fundamentals",
         "description": "Basic React concepts test",
         "subject": "React",
         "duration_minutes": 60,
         "total_marks": 50,
         "passing_marks": 25,
         "negative_marking_enabled": true,
         "status": "published",
         "start_date": null,
         "end_date": null,
         "max_attempts": 2,
         "randomize_questions": true,
         "question_ids": ["q1", "q2"],
         "created_by": "admin-1",
         "created_at": "2024-01-15T00:00:00Z"
       }
     ]
   }
   ```
   
   **`public/mock-data/attempts.json`:**
   ```json
   {
     "attempts": [
       {
         "id": "attempt-1",
         "exam_id": "exam-1",
         "student_id": "student-1",
         "attempt_number": 1,
         "start_time": "2024-01-20T10:00:00Z",
         "end_time": "2024-01-20T10:45:00Z",
         "time_taken_seconds": 2700,
         "status": "submitted",
         "randomized_question_order": ["q1", "q2"],
         "answers": [
           {
             "question_id": "q1",
             "student_answer": "A Library",
             "is_correct": true,
             "marks_obtained": 2
           },
           {
             "question_id": "q2",
             "student_answer": "JSX is a syntax extension...",
             "is_correct": null,
             "marks_obtained": 4
           }
         ]
       }
     ]
   }
   ```
   
   **`public/mock-data/results.json`:**
   ```json
   {
     "results": [
       {
         "id": "result-1",
         "attempt_id": "attempt-1",
         "student_id": "student-1",
         "exam_id": "exam-1",
         "total_marks": 50,
         "marks_obtained": 38,
         "percentage": 76,
         "grade": "B",
         "pass_status": "pass",
         "evaluated_at": "2024-01-20T10:46:00Z"
       }
     ]
   }
   ```

4. **Create Mock Service** (`services/mockService.js`)
   ```jsx
   // Simulates API delays for realistic behavior
   const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
   
   // Load mock data
   const loadMockData = async (filename) => {
     const response = await fetch(`/mock-data/${filename}`);
     return response.json();
   };
   
   // Mock authentication
   export const mockAuthService = {
     login: async (credentials) => {
       await delay(500);
       const data = await loadMockData('users.json');
       const user = data.users.find(
         u => u.email === credentials.email && u.password === credentials.password
       );
       
       if (user) {
         return {
           access_token: 'mock-jwt-token-' + user.id,
           token_type: 'Bearer',
           user: { ...user, password: undefined }
         };
       }
       throw new Error('Invalid credentials');
     },
     
     register: async (userData) => {
       await delay(500);
       const newUser = {
         id: 'user-' + Date.now(),
         ...userData,
         created_at: new Date().toISOString()
       };
       return { ...newUser, password: undefined };
     },
     
     getCurrentUser: () => {
       const user = localStorage.getItem('user');
       return user ? JSON.parse(user) : null;
     }
   };
   
   // Mock question service
   export const mockQuestionService = {
     getAllQuestions: async (filters = {}) => {
       await delay(300);
       const data = await loadMockData('questions.json');
       let questions = data.questions;
       
       // Apply filters
       if (filters.subject) {
         questions = questions.filter(q => q.subject === filters.subject);
       }
       if (filters.difficulty) {
         questions = questions.filter(q => q.difficulty === filters.difficulty);
       }
       
       return { data: questions };
     },
     
     createQuestion: async (questionData) => {
       await delay(500);
       return {
         data: {
           id: 'q-' + Date.now(),
           ...questionData,
           created_at: new Date().toISOString()
         }
       };
     },
     
     updateQuestion: async (id, questionData) => {
       await delay(500);
       return { data: { id, ...questionData } };
     },
     
     deleteQuestion: async (id) => {
       await delay(500);
       return { data: { message: 'Question deleted' } };
     }
   };
   
   // Mock exam service
   export const mockExamService = {
     getAllExams: async () => {
       await delay(300);
       const data = await loadMockData('exams.json');
       return { data: data.exams };
     },
     
     getAvailableExams: async () => {
       await delay(300);
       const data = await loadMockData('exams.json');
       const available = data.exams.filter(e => e.status === 'published');
       return { data: available };
     },
     
     createExam: async (examData) => {
       await delay(500);
       return {
         data: {
           id: 'exam-' + Date.now(),
           ...examData,
           status: 'draft',
           created_at: new Date().toISOString()
         }
       };
     }
   };
   
   // Mock attempt service
   export const mockAttemptService = {
     startAttempt: async (examId) => {
       await delay(500);
       const examsData = await loadMockData('exams.json');
       const questionsData = await loadMockData('questions.json');
       
       const exam = examsData.exams.find(e => e.id === examId);
       const questions = questionsData.questions.filter(
         q => exam.question_ids.includes(q.id)
       );
       
       // Remove correct answers
       const questionsWithoutAnswers = questions.map(q => ({
         ...q,
         correct_answer: undefined
       }));
       
       return {
         data: {
           id: 'attempt-' + Date.now(),
           exam_id: examId,
           exam_title: exam.title,
           duration_minutes: exam.duration_minutes,
           start_time: new Date().toISOString(),
           time_remaining_seconds: exam.duration_minutes * 60,
           status: 'in_progress',
           questions: questionsWithoutAnswers
         }
       };
     },
     
     submitAttempt: async (attemptId, answers) => {
       await delay(1000);
       return {
         data: {
           attempt_id: attemptId,
           result_id: 'result-' + Date.now(),
           status: 'submitted'
         }
       };
     }
   };
   
   // Mock result service
   export const mockResultService = {
     getMyResults: async () => {
       await delay(300);
       const data = await loadMockData('results.json');
       return { data: data.results };
     },
     
     getResultByAttemptId: async (attemptId) => {
       await delay(300);
       const data = await loadMockData('results.json');
       const result = data.results.find(r => r.attempt_id === attemptId);
       return { data: result };
     }
   };
   
   // Mock analytics service
   export const mockAnalyticsService = {
     getMyPerformance: async () => {
       await delay(300);
       return {
         data: {
           total_exams_attempted: 5,
           average_score: 78.5,
           highest_score: 92,
           lowest_score: 65,
           pass_rate: 100,
           subject_wise_performance: {
             'React': 85,
             'JavaScript': 72,
             'CSS': 80
           }
         }
       };
     }
   };
   ```

5. **Create Service Wrapper with Toggle** (`services/authService.js`)
   ```jsx
   import api from './api';
   import { mockAuthService } from './mockService';
   
   const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';
   
   export const authService = {
     register: async (userData) => {
       if (USE_MOCK) {
         return mockAuthService.register(userData);
       }
       const response = await api.post('/auth/register', userData);
       return response.data;
     },
     
     login: async (credentials) => {
       if (USE_MOCK) {
         const data = await mockAuthService.login(credentials);
         if (data.access_token) {
           localStorage.setItem('token', data.access_token);
           localStorage.setItem('user', JSON.stringify(data.user));
         }
         return data;
       }
       const response = await api.post('/auth/login', credentials);
       if (response.data.access_token) {
         localStorage.setItem('token', response.data.access_token);
         localStorage.setItem('user', JSON.stringify(response.data.user));
       }
       return response.data;
     },
     
     logout: () => {
       localStorage.removeItem('token');
       localStorage.removeItem('user');
     },
     
     getCurrentUser: () => {
       if (USE_MOCK) {
         return mockAuthService.getCurrentUser();
       }
       const user = localStorage.getItem('user');
       return user ? JSON.parse(user) : null;
     },
     
     getToken: () => {
       return localStorage.getItem('token');
     },
   };
   ```
   
   **Similarly update all other service files** (`questionService.js`, `examService.js`, etc.) with the same pattern.

6. **Create Mock Data Indicator** (`components/common/MockDataIndicator.jsx`)
   ```jsx
   import { AlertCircle } from 'lucide-react';
   
   export const MockDataIndicator = () => {
     const useMock = process.env.REACT_APP_USE_MOCK_DATA === 'true';
     
     if (!useMock) return null;
     
     return (
       <div 
         className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50"
         data-testid="mock-data-indicator"
       >
         <AlertCircle className="h-5 w-5" />
         <span className="font-medium">Using Mock Data</span>
       </div>
     );
   };
   ```

7. **Theme System Implementation** (Same as before)
   - Create ThemeContext
   - Create ThemeToggle component
   - Configure Tailwind for dark mode

8. **Create Essential UI Components** (Same as before)
   - Use shadcn/ui components
   - Ensure dark mode support

9. **Create Layout Components** (Same as before)
   - Navbar with theme toggle
   - Layout wrapper
   - Responsive design

10. **Update App.js to include MockDataIndicator**
    ```jsx
    import { MockDataIndicator } from '@/components/common/MockDataIndicator';
    
    function App() {
      return (
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Your routes */}
              </Routes>
              <MockDataIndicator />
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      );
    }
    ```

#### ✅ Deliverables:
- Complete folder structure
- Theme toggle working (dark/light)
- All base UI components available
- **Mock data system fully functional**
- **Environment toggle working**
- **Mock data indicator showing**
- Responsive layout created

#### 🧪 Testing:
- Test theme toggle
- **Test with REACT_APP_USE_MOCK_DATA=true**
- Verify mock data loads correctly
- Test responsive design
- Verify mock data indicator appears

---

### **PHASE 2-8: All Features with Mock Data Support**

**All remaining phases (Authentication, Question Management, Exam Management, Attempt System, Results, Analytics, etc.) follow the same pattern:**

1. Build the UI components
2. Create service functions with mock/real API toggle
3. Test completely with mock data
4. Verify all features work without backend

**Key Pattern for all services:**
```jsx
const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const someService = {
  someFunction: async (params) => {
    if (USE_MOCK) {
      return mockSomeService.someFunction(params);
    }
    const response = await api.post('/endpoint', params);
    return response.data;
  }
};
```

---

## 🔄 SWITCHING BETWEEN MOCK AND REAL API

### Development with Mock Data (Frontend Only)
```env
REACT_APP_USE_MOCK_DATA=true
REACT_APP_BACKEND_URL=http://localhost:8001  # Not used yet
```

**Benefits:**
- ✅ Develop entire frontend without backend
- ✅ Test all UI flows
- ✅ Fast development cycle
- ✅ No API dependencies

### Production with Real Backend
```env
REACT_APP_USE_MOCK_DATA=false
REACT_APP_BACKEND_URL=https://api.yourbackend.com
```

**When to switch:**
- ✅ Backend is fully developed
- ✅ All APIs are tested
- ✅ Database is set up

---

## 📋 MOCK DATA MANAGEMENT

### Adding New Mock Data
1. Add to appropriate JSON file in `public/mock-data/`
2. Update mock service functions
3. Test with UI

### Mock Data Best Practices
- Keep data realistic
- Include edge cases (empty lists, errors)
- Match real API response format exactly
- Include various user scenarios

### Syncing Mock Data with Real API
- Mock responses should match real API contract
- Use same field names and data types
- Include same validation errors

---

## 🎨 COMPLETE PHASE LIST

### **PHASE 1:** Foundation, UI Components & Mock System (5-6 credits) ✅
### **PHASE 2:** Authentication with Mock Support (5-6 credits)
### **PHASE 3:** Admin - Question Bank UI with Mock (5-6 credits)
### **PHASE 4:** Admin - Exam Management UI with Mock (5-6 credits)
### **PHASE 5:** Student - Exam Attempt UI with Mock (5-6 credits)
### **PHASE 6:** Student - Results Dashboard with Mock (5-6 credits)
### **PHASE 7:** Admin - Analytics UI with Mock (5-6 credits)
### **PHASE 8:** PWA, Optimization & Production Ready (5-6 credits)

**All phases can be completed using mock data before backend development starts!**

---

## 🚀 DEPLOYMENT WORKFLOW

### Step 1: Develop Frontend with Mock Data
```bash
# Set in .env
REACT_APP_USE_MOCK_DATA=true

# Develop and test all features
yarn start
```

### Step 2: Develop Backend (Later)
- Follow BACKEND_WORKFLOW.md
- Build all APIs
- Set up MySQL database

### Step 3: Switch to Real API
```bash
# Update .env
REACT_APP_USE_MOCK_DATA=false
REACT_APP_BACKEND_URL=http://localhost:8001

# Test with real backend
yarn start
```

### Step 4: Production Deployment
```bash
# Build for production
yarn build

# Deploy with real API
REACT_APP_USE_MOCK_DATA=false
REACT_APP_BACKEND_URL=https://api.production.com
```

---

## ✅ SUCCESS CRITERIA

### Frontend-Only Development (Mock Data)
- ✅ All UI components working
- ✅ All user flows testable
- ✅ Responsive design complete
- ✅ Theme toggle working
- ✅ Mock data indicator showing
- ✅ No backend dependencies

### Full-Stack Integration (Real API)
- ✅ Successfully switches to real API
- ✅ All API calls working
- ✅ Data persists in MySQL
- ✅ Mock indicator removed
- ✅ Production ready

---

**End of Frontend Workflow Document**

**Remember: Build the ENTIRE frontend first with mock data, then build the backend!**
