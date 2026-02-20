import api from './api';
import { mockAnalyticsService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const analyticsService = {
  getMyPerformance: async () => {
    if (USE_MOCK) {
      return await mockAnalyticsService.getMyPerformance();
    }
    const response = await api.get('/analytics/my-performance');
    return response.data;
  },
  
  getExamAnalytics: async (examId) => {
    if (USE_MOCK) {
      return await mockAnalyticsService.getExamAnalytics(examId);
    }
    const response = await api.get(`/analytics/exam/${examId}`);
    return response.data;
  },
  
  getLeaderboard: async (examId) => {
    if (USE_MOCK) {
      return await mockAnalyticsService.getLeaderboard(examId);
    }
    const response = await api.get(`/analytics/leaderboard/${examId}`);
    return response.data;
  },
  
  getOverallAnalytics: async () => {
    if (USE_MOCK) {
      return await mockAnalyticsService.getOverallAnalytics();
    }
    const response = await api.get('/analytics/overall');
    return response.data;
  }
};
