// Simulates API delays for realistic behavior
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Load mock data
const loadMockData = async (filename) => {
  const response = await fetch(`/mock-data/${filename}`);
  if (!response.ok) {
    throw new Error(`Failed to load mock data: ${filename}`);
  }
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
      is_active: true,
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
    if (filters.question_type) {
      questions = questions.filter(q => q.question_type === filters.question_type);
    }
    
    return questions;
  },
  
  getQuestionById: async (id) => {
    await delay(200);
    const data = await loadMockData('questions.json');
    return data.questions.find(q => q.id === id);
  },
  
  createQuestion: async (questionData) => {
    await delay(500);
    return {
      id: 'q-' + Date.now(),
      ...questionData,
      created_by: 'admin-1',
      created_at: new Date().toISOString()
    };
  },
  
  updateQuestion: async (id, questionData) => {
    await delay(500);
    return { id, ...questionData };
  },
  
  deleteQuestion: async (id) => {
    await delay(500);
    return { message: 'Question deleted successfully' };
  },
  
  bulkUpload: async (questions) => {
    await delay(1000);
    return {
      success: true,
      count: questions.length,
      message: `${questions.length} questions uploaded successfully`
    };
  }
};

// Mock exam service
export const mockExamService = {
  getAllExams: async (filters = {}) => {
    await delay(300);
    const data = await loadMockData('exams.json');
    let exams = data.exams;
    
    if (filters.status) {
      exams = exams.filter(e => e.status === filters.status);
    }
    if (filters.subject) {
      exams = exams.filter(e => e.subject === filters.subject);
    }
    
    return exams;
  },
  
  getAvailableExams: async () => {
    await delay(300);
    const data = await loadMockData('exams.json');
    const available = data.exams.filter(e => e.status === 'published');
    
    // Add attempts_left for each exam
    return available.map(exam => ({
      ...exam,
      attempts_left: exam.max_attempts - 0 // In real app, would check user's attempts
    }));
  },
  
  getExamById: async (id) => {
    await delay(200);
    const data = await loadMockData('exams.json');
    return data.exams.find(e => e.id === id);
  },
  
  createExam: async (examData) => {
    await delay(500);
    return {
      id: 'exam-' + Date.now(),
      ...examData,
      status: 'draft',
      created_by: 'admin-1',
      created_at: new Date().toISOString()
    };
  },
  
  updateExam: async (id, examData) => {
    await delay(500);
    return { id, ...examData };
  },
  
  deleteExam: async (id) => {
    await delay(500);
    return { message: 'Exam deleted successfully' };
  },
  
  publishExam: async (id) => {
    await delay(500);
    return { id, status: 'published', message: 'Exam published successfully' };
  },
  
  closeExam: async (id) => {
    await delay(500);
    return { id, status: 'closed', message: 'Exam closed successfully' };
  }
};

// Mock attempt service
export const mockAttemptService = {
  startAttempt: async (examId) => {
    await delay(500);
    const examsData = await loadMockData('exams.json');
    const questionsData = await loadMockData('questions.json');
    
    const exam = examsData.exams.find(e => e.id === examId);
    if (!exam) throw new Error('Exam not found');
    
    const questions = questionsData.questions.filter(
      q => exam.question_ids.includes(q.id)
    );
    
    // Remove correct answers for student view
    const questionsWithoutAnswers = questions.map(q => ({
      ...q,
      correct_answer: undefined
    }));
    
    // Randomize if needed
    const orderedQuestions = exam.randomize_questions
      ? questionsWithoutAnswers.sort(() => Math.random() - 0.5)
      : questionsWithoutAnswers;
    
    return {
      id: 'attempt-' + Date.now(),
      exam_id: examId,
      exam_title: exam.title,
      exam_description: exam.description,
      duration_minutes: exam.duration_minutes,
      total_marks: exam.total_marks,
      passing_marks: exam.passing_marks,
      negative_marking_enabled: exam.negative_marking_enabled,
      start_time: new Date().toISOString(),
      time_remaining_seconds: exam.duration_minutes * 60,
      status: 'in_progress',
      questions: orderedQuestions
    };
  },
  
  saveAnswer: async (attemptId, questionId, answer) => {
    await delay(200);
    return { success: true, message: 'Answer saved' };
  },
  
  submitAttempt: async (attemptId, answers) => {
    await delay(1000);
    return {
      attempt_id: attemptId,
      result_id: 'result-' + Date.now(),
      status: 'submitted',
      message: 'Exam submitted successfully'
    };
  },
  
  getAttemptById: async (id) => {
    await delay(300);
    const data = await loadMockData('attempts.json');
    return data.attempts.find(a => a.id === id);
  }
};

// Mock result service
export const mockResultService = {
  getMyResults: async () => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const examsData = await loadMockData('exams.json');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Filter results for current user
    const userResults = resultsData.results.filter(r => r.student_id === user.id);
    
    // Enrich with exam details
    return userResults.map(result => {
      const exam = examsData.exams.find(e => e.id === result.exam_id);
      return {
        ...result,
        exam_title: exam?.title || 'Unknown Exam',
        exam_subject: exam?.subject || 'Unknown Subject'
      };
    });
  },
  
  getResultByAttemptId: async (attemptId) => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const attemptsData = await loadMockData('attempts.json');
    const questionsData = await loadMockData('questions.json');
    const examsData = await loadMockData('exams.json');
    
    const result = resultsData.results.find(r => r.attempt_id === attemptId);
    if (!result) throw new Error('Result not found');
    
    const attempt = attemptsData.attempts.find(a => a.id === attemptId);
    const exam = examsData.exams.find(e => e.id === result.exam_id);
    
    // Enrich answers with question details
    const enrichedAnswers = attempt?.answers.map(ans => {
      const question = questionsData.questions.find(q => q.id === ans.question_id);
      return {
        ...ans,
        question_text: question?.question_text,
        question_type: question?.question_type,
        options: question?.options,
        correct_answer: question?.correct_answer,
        marks: question?.marks
      };
    }) || [];
    
    return {
      ...result,
      exam_title: exam?.title,
      exam_subject: exam?.subject,
      time_taken_seconds: attempt?.time_taken_seconds,
      answers: enrichedAnswers
    };
  },
  
  getAllResults: async () => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const examsData = await loadMockData('exams.json');
    const usersData = await loadMockData('users.json');
    
    return resultsData.results.map(result => {
      const exam = examsData.exams.find(e => e.id === result.exam_id);
      const student = usersData.users.find(u => u.id === result.student_id);
      return {
        ...result,
        exam_title: exam?.title,
        student_name: student?.full_name
      };
    });
  }
};

// Mock analytics service
export const mockAnalyticsService = {
  getMyPerformance: async () => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    const userResults = resultsData.results.filter(r => r.student_id === user.id);
    
    if (userResults.length === 0) {
      return {
        total_exams_attempted: 0,
        average_score: 0,
        highest_score: 0,
        lowest_score: 0,
        pass_rate: 0,
        subject_wise_performance: {}
      };
    }
    
    const scores = userResults.map(r => r.percentage);
    const passCount = userResults.filter(r => r.pass_status === 'pass').length;
    
    return {
      total_exams_attempted: userResults.length,
      average_score: scores.reduce((a, b) => a + b, 0) / scores.length,
      highest_score: Math.max(...scores),
      lowest_score: Math.min(...scores),
      pass_rate: (passCount / userResults.length) * 100,
      subject_wise_performance: {
        'React': 76,
        'JavaScript': 76,
        'CSS': 0,
        'Web Development': 0
      },
      recent_attempts: userResults.slice(-5)
    };
  },
  
  getExamAnalytics: async (examId) => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const attemptsData = await loadMockData('attempts.json');
    
    const examResults = resultsData.results.filter(r => r.exam_id === examId);
    
    if (examResults.length === 0) {
      return {
        total_attempts: 0,
        average_score: 0,
        highest_score: 0,
        lowest_score: 0,
        pass_percentage: 0,
        question_wise_accuracy: []
      };
    }
    
    const scores = examResults.map(r => r.percentage);
    const passCount = examResults.filter(r => r.pass_status === 'pass').length;
    
    return {
      total_attempts: examResults.length,
      average_score: scores.reduce((a, b) => a + b, 0) / scores.length,
      highest_score: Math.max(...scores),
      lowest_score: Math.min(...scores),
      pass_percentage: (passCount / examResults.length) * 100,
      question_wise_accuracy: [],
      score_distribution: {
        '0-25': examResults.filter(r => r.percentage < 25).length,
        '25-50': examResults.filter(r => r.percentage >= 25 && r.percentage < 50).length,
        '50-75': examResults.filter(r => r.percentage >= 50 && r.percentage < 75).length,
        '75-100': examResults.filter(r => r.percentage >= 75).length
      }
    };
  },
  
  getLeaderboard: async (examId) => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const usersData = await loadMockData('users.json');
    const attemptsData = await loadMockData('attempts.json');
    
    const examResults = resultsData.results
      .filter(r => r.exam_id === examId)
      .sort((a, b) => b.percentage - a.percentage);
    
    return examResults.map((result, index) => {
      const student = usersData.users.find(u => u.id === result.student_id);
      const attempt = attemptsData.attempts.find(a => a.id === result.attempt_id);
      return {
        rank: index + 1,
        student_id: result.student_id,
        student_name: student?.full_name || 'Unknown',
        score: result.marks_obtained,
        percentage: result.percentage,
        grade: result.grade,
        time_taken: attempt?.time_taken_seconds
      };
    });
  },
  
  getOverallAnalytics: async () => {
    await delay(300);
    const resultsData = await loadMockData('results.json');
    const examsData = await loadMockData('exams.json');
    const questionsData = await loadMockData('questions.json');
    
    return {
      total_exams: examsData.exams.length,
      total_questions: questionsData.questions.length,
      total_attempts: resultsData.results.length,
      average_pass_rate: 85,
      popular_subjects: [
        { subject: 'React', count: 5 },
        { subject: 'JavaScript', count: 5 },
        { subject: 'CSS', count: 3 }
      ]
    };
  }
};
