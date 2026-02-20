import api from './api';
import { mockResultService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const resultService = {
  getMyResults: async () => {
    if (USE_MOCK) {
      return await mockResultService.getMyResults();
    }
    const response = await api.get('/results/my-results');
    return response.data;
  },
  
  getResultByAttemptId: async (attemptId) => {
    if (USE_MOCK) {
      return await mockResultService.getResultByAttemptId(attemptId);
    }
    const response = await api.get(`/results/attempt/${attemptId}`);
    return response.data;
  },
  
  getAllResults: async () => {
    if (USE_MOCK) {
      return await mockResultService.getAllResults();
    }
    const response = await api.get('/results/all');
    return response.data;
  }
};
