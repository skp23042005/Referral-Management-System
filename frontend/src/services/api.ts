import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token if present in localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('referral_admin_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle 401s
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/admin/login')) {
      localStorage.removeItem('referral_admin_token');
      localStorage.removeItem('referral_admin_user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Public API
export const publicApi = {
  // Jobs
  getJobs: (params?: Record<string, any>) => apiClient.get('/jobs', { params }),
  getJobById: (id: string) => apiClient.get(`/jobs/${id}`),
  getJobAvailability: (id: string) => apiClient.get(`/jobs/${id}/availability`),

  // Referrals
  submitReferral: (formData: FormData) =>
    apiClient.post('/referrals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  trackReferral: (referralId: string, verificationContact: string) =>
    apiClient.post('/referrals/track', { referralId, verificationContact }),
  getReceiptData: (referralId: string) => apiClient.get(`/referrals/receipt/${referralId}`),

  // Site Info
  getSettings: () => apiClient.get('/settings'),
  submitContact: (data: { name: string; email: string; phone?: string; subject: string; message: string }) =>
    apiClient.post('/contact', data)
};

// Admin API
export const adminApi = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    apiClient.post('/admin/auth/login', credentials),
  getMe: () => apiClient.get('/admin/auth/me'),
  logout: () => apiClient.post('/admin/auth/logout'),

  // Dashboard & Reports
  getOverviewMetrics: () => apiClient.get('/admin/reports/overview'),
  exportReferralsCsvUrl: (params?: Record<string, any>) => {
    const query = new URLSearchParams(params || {}).toString();
    return `${API_BASE_URL}/admin/reports/export?${query}`;
  },

  // Referrals
  getReferrals: (params?: Record<string, any>) => apiClient.get('/referrals', { params }),
  getReferralById: (id: string) => apiClient.get(`/referrals/${id}`),
  updateReferralStatus: (id: string, data: { status: string; note?: string }) =>
    apiClient.put(`/referrals/${id}/status`, data),
  deleteReferral: (id: string) => apiClient.delete(`/referrals/${id}`),

  // Jobs
  createJob: (jobData: any) => apiClient.post('/jobs', jobData),
  updateJob: (id: string, jobData: any) => apiClient.put(`/jobs/${id}`, jobData),
  deleteJob: (id: string) => apiClient.delete(`/jobs/${id}`),
  updateJobCapacity: (id: string, data: { action: string; capacityChange?: number; newCapacity?: number; status?: string }) =>
    apiClient.put(`/jobs/${id}/capacity`, data),

  // Candidates & Referrers
  getCandidates: (params?: Record<string, any>) => apiClient.get('/admin/candidates', { params }),
  getCandidateById: (id: string) => apiClient.get(`/admin/candidates/${id}`),
  getReferrers: (params?: Record<string, any>) => apiClient.get('/admin/referrers', { params }),

  // Messages & Settings
  getContactMessages: (params?: Record<string, any>) => apiClient.get('/contact', { params }),
  updateMessageStatus: (id: string, status: string) => apiClient.put(`/contact/${id}`, { status }),
  updateSettings: (settingsData: any) => apiClient.put('/settings', settingsData)
};
