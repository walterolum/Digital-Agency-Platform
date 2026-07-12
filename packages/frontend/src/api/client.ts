import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, getRefreshToken, getTokenVersion, setTokenStore, triggerLogout } from '../store/token-store';

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let _refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (_refreshInFlight) return _refreshInFlight;
  _refreshInFlight = (async () => {
    const rt = getRefreshToken();
    const tokenVersionAtStart = getTokenVersion();
    if (!rt) return null;
    try {
      const { data } = await axios.post('/api/v1/auth/refresh', { refreshToken: rt });
      const { accessToken, refreshToken: newRt } = data.data;
      setTokenStore(accessToken, newRt);
      return accessToken;
    } catch {
      if (getTokenVersion() === tokenVersionAtStart) {
        triggerLogout();
      }
      return null;
    } finally {
      _refreshInFlight = null;
    }
  })();
  return _refreshInFlight;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      const originalRequest = error.config as any;
      if (originalRequest?._retry) return Promise.reject(error);
      originalRequest._retry = true;
      const token = await refreshAccessToken();
      if (token) {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  register: (data: { email: string; password: string; firstName: string; lastName: string; referralCode?: string }) =>
    api.post('/auth/register', data),
  logout: (refreshToken?: string) => api.post('/auth/logout', { refreshToken }),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
  me: () => api.get('/auth/me'),
};

export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => api.put('/users/password', data),
  getProducts: (params?: any) => api.get('/users/products', { params }),
  getOrders: (params?: any) => api.get('/users/orders', { params }),
  getNotifications: (params?: any) => api.get('/users/notifications', { params }),
  markNotificationRead: (id: string) => api.put(`/users/notifications/${id}/read`),
  getTemplates: (params?: any) => api.get('/users/templates', { params }),
  saveTemplate: (data: any) => api.post('/users/templates', data),
  deleteTemplate: (id: string) => api.delete(`/users/templates/${id}`),
};

export const generatorApi = {
  getAll: () => api.get('/generators'),
  getByKey: (key: string) => api.get(`/generators/${key}`),
  getInfo: (key: string) => api.get(`/generators/${key}/info`),
  chat: (key: string, messages: any[], sessionData?: Record<string, any>) =>
    api.post(`/generators/${key}/chat`, { messages, sessionData }),
  orchestrate: (request: string) => api.post('/generators/orchestrate', { request }),
  enterpriseChat: (module: string, messages: any[]) =>
    api.post(`/generators/enterprise/${module}/chat`, { messages }),
  getTemplates: (key: string) => api.get(`/generators/${key}/templates`),
  getFonts: (key: string) => api.get(`/generators/${key}/fonts`),
  getColors: (key: string) => api.get(`/generators/${key}/colors`),
  exportDesign: (key: string, designState: any, format: string) =>
    api.post(`/generators/${key}/export`, { designState, format }, { responseType: 'blob' }),
  aiGenerate: (key: string, prompt: string, opts?: { style?: string; layoutType?: string; palette?: string[]; model?: string }) =>
    api.post(`/generators/${key}/ai-generate`, { prompt, ...opts }),
};

export const productApi = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  duplicate: (id: string) => api.post(`/products/${id}/duplicate`),
};

export const orderApi = {
  getAll: (params?: any) => api.get('/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  create: (data: any) => api.post('/orders', data),
};

export const paymentApi = {
  createIntent: (data: any) => api.post('/payments/create-intent', data),
  confirm: (data: any) => api.post('/payments/confirm', data),
  getMethods: () => api.get('/payments/methods'),
  getHistory: (params?: any) => api.get('/payments/history', { params }),
};

export const subscriptionApi = {
  getPlans: () => api.get('/subscriptions/plans'),
  getCurrent: () => api.get('/subscriptions/current'),
  cancel: () => api.put('/subscriptions/cancel'),
  change: (data: any) => api.put('/subscriptions/change', data),
};

export const aiApi = {
  generate: (data: any) => api.post('/ai/generate', data),
  improve: (data: any) => api.post('/ai/improve', data),
  suggestDesign: (data: any) => api.post('/ai/suggest-design', data),
  brandSuggestions: (data: any) => api.post('/ai/brand-suggestions', data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserStatus: (id: string, status: string) => api.patch(`/admin/users/${id}/status`, { status }),
  getOrders: (params?: any) => api.get('/admin/orders', { params }),
  getAnalytics: (params?: any) => api.get('/admin/analytics', { params }),
  getSettings: () => api.get('/admin/settings'),
  updateSetting: (data: any) => api.put('/admin/settings', data),
  getAuditLogs: (params?: any) => api.get('/admin/audit-logs', { params }),
};

export const v2Api = axios.create({
  baseURL: '/api/v2',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

v2Api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const templateLibraryApi = {
  getAll: (params?: { generatorKey?: string; style?: string; query?: string; limit?: number }) =>
    v2Api.get('/templates', { params }),
  getStyles: () => v2Api.get('/templates/styles'),
  getForGenerator: (generatorKey: string, style?: string) =>
    v2Api.get(`/templates/${generatorKey}`, { params: { style } }),
  personalize: (generatorKey: string, data: { designState: any; colors?: any; fonts?: any; style?: string }) =>
    v2Api.post(`/templates/${generatorKey}/personalize`, data),
  aiVariation: (generatorKey: string, data: { style?: string; prompt?: string }) =>
    v2Api.post(`/templates/${generatorKey}/ai-variation`, data),
  applyStyle: (generatorKey: string, data: { style: string; designState: any }) =>
    v2Api.post(`/templates/${generatorKey}/apply-style`, data),
  aiGenerate: (data: { generatorKey: string; prompt?: string; style?: string; layoutType?: string }) =>
    v2Api.post('/templates/ai-generate', data),
};

export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadMultiple: (files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return api.post('/uploads/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
