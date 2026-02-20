import api from './api';
import { mockAuthService } from './mockService';

const USE_MOCK = process.env.REACT_APP_USE_MOCK_DATA === 'true';

export const authService = {
  register: async (userData) => {
    if (USE_MOCK) {
      const data = await mockAuthService.register(userData);
      return data;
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
  
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};
