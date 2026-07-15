import axios from 'axios';
import type { User, Task, Group, AuthResponse, Notification } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }
        
        const response = await axios.post(`${API_URL}/api/auth/refresh`, {
          refreshToken,
        });
        
        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  callback: (token: string, provider?: string) =>
    api.post<AuthResponse>('/api/auth/callback', { token, provider }),
  
  refresh: () =>
    api.post('/api/auth/refresh'),
  
  logout: () =>
    api.post('/api/auth/logout'),
  
  me: () =>
    api.get<User>('/api/auth/me'),
};

// Users API
export const usersApi = {
  getAll: () =>
    api.get<{ users: User[] }>('/api/users'),
  
  getMe: () =>
    api.get<User>('/api/users/me'),
  
  invite: (data: { email: string; name: string; designation?: string; department?: string }) =>
    api.post('/api/users', data),
  
  update: (id: string, data: Partial<User>) =>
    api.patch(`/api/users/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/api/users/${id}`),
};

// Tasks API
export const tasksApi = {
  getAll: () =>
    api.get<{ tasks: Task[] }>('/api/tasks'),
  
  create: (data: Partial<Task>) =>
    api.post('/api/tasks', data),
  
  update: (id: string, data: Partial<Task>) =>
    api.patch(`/api/tasks/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/api/tasks/${id}`),
};

// Groups API
export const groupsApi = {
  getAll: () =>
    api.get<{ groups: Group[] }>('/api/groups'),
  
  create: (data: Partial<Group>) =>
    api.post('/api/groups', data),
  
  update: (id: string, data: Partial<Group>) =>
    api.patch(`/api/groups/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/api/groups/${id}`),
};

// Notifications API
export const notificationsApi = {
  getAll: () =>
    api.get<{ notifications: Notification[] }>('/api/notifications'),
};