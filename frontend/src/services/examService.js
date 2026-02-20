import api from './api';
import { mockExamService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const examService = {
  getAllExams: async (filters = {}) => {
    if (USE_MOCK) {
      return await mockExamService.getAllExams(filters);
    }
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/exams?${params}`);
    return response.data;
  },
  
  getAvailableExams: async () => {
    if (USE_MOCK) {
      return await mockExamService.getAvailableExams();
    }
    const response = await api.get('/exams/available');
    return response.data;
  },
  
  getExamById: async (id) => {
    if (USE_MOCK) {
      return await mockExamService.getExamById(id);
    }
    const response = await api.get(`/exams/${id}`);
    return response.data;
  },
  
  createExam: async (examData) => {
    if (USE_MOCK) {
      return await mockExamService.createExam(examData);
    }
    const response = await api.post('/exams', examData);
    return response.data;
  },
  
  updateExam: async (id, examData) => {
    if (USE_MOCK) {
      return await mockExamService.updateExam(id, examData);
    }
    const response = await api.put(`/exams/${id}`, examData);
    return response.data;
  },
  
  deleteExam: async (id) => {
    if (USE_MOCK) {
      return await mockExamService.deleteExam(id);
    }
    const response = await api.delete(`/exams/${id}`);
    return response.data;
  },
  
  publishExam: async (id) => {
    if (USE_MOCK) {
      return await mockExamService.publishExam(id);
    }
    const response = await api.patch(`/exams/${id}/publish`);
    return response.data;
  },
  
  closeExam: async (id) => {
    if (USE_MOCK) {
      return await mockExamService.closeExam(id);
    }
    const response = await api.patch(`/exams/${id}/close`);
    return response.data;
  }
};
