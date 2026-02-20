import api from './api';
import { mockAttemptService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const attemptService = {
  startAttempt: async (examId) => {
    if (USE_MOCK) {
      return await mockAttemptService.startAttempt(examId);
    }
    const response = await api.post('/attempts/start', { exam_id: examId });
    return response.data;
  },
  
  saveAnswer: async (attemptId, questionId, answer) => {
    if (USE_MOCK) {
      return await mockAttemptService.saveAnswer(attemptId, questionId, answer);
    }
    const response = await api.post(`/attempts/${attemptId}/answer`, {
      question_id: questionId,
      student_answer: answer
    });
    return response.data;
  },
  
  submitAttempt: async (attemptId, answers) => {
    if (USE_MOCK) {
      return await mockAttemptService.submitAttempt(attemptId, answers);
    }
    const response = await api.post(`/attempts/${attemptId}/submit`, { answers });
    return response.data;
  },
  
  getAttemptById: async (id) => {
    if (USE_MOCK) {
      return await mockAttemptService.getAttemptById(id);
    }
    const response = await api.get(`/attempts/${id}`);
    return response.data;
  }
};
