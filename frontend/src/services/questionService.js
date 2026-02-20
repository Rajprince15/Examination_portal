import api from './api';
import { mockQuestionService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const questionService = {
  getAllQuestions: async (filters = {}) => {
    if (USE_MOCK) {
      return await mockQuestionService.getAllQuestions(filters);
    }
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/questions?${params}`);
    return response.data;
  },
  
  getQuestionById: async (id) => {
    if (USE_MOCK) {
      return await mockQuestionService.getQuestionById(id);
    }
    const response = await api.get(`/questions/${id}`);
    return response.data;
  },
  
  createQuestion: async (questionData) => {
    if (USE_MOCK) {
      return await mockQuestionService.createQuestion(questionData);
    }
    const response = await api.post('/questions', questionData);
    return response.data;
  },
  
  updateQuestion: async (id, questionData) => {
    if (USE_MOCK) {
      return await mockQuestionService.updateQuestion(id, questionData);
    }
    const response = await api.put(`/questions/${id}`, questionData);
    return response.data;
  },
  
  deleteQuestion: async (id) => {
    if (USE_MOCK) {
      return await mockQuestionService.deleteQuestion(id);
    }
    const response = await api.delete(`/questions/${id}`);
    return response.data;
  },
  
  bulkUpload: async (questions) => {
    if (USE_MOCK) {
      return await mockQuestionService.bulkUpload(questions);
    }
    const response = await api.post('/questions/bulk', { questions });
    return response.data;
  }
};
