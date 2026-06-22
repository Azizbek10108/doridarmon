import axios from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

const api = axios.create({ baseURL: BASE, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (phone, password) => api.post('/auth/login', { phone, password }),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (page = 0, size = 15) => api.get(`/admin/users?page=${page}&size=${size}`),
  changeRole: (id, role) => api.patch(`/admin/users/${id}/role?role=${role}`),
  toggleActive: (id) => api.patch(`/admin/users/${id}/toggle-active`),
  togglePremium: (id) => api.patch(`/admin/users/${id}/toggle-premium`),
};

export const medicineApi = {
  search: (q, page = 0) => api.get(`/medicines/search?q=${encodeURIComponent(q)}&page=${page}`),
  create: (data) => api.post('/medicines', data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  delete: (id) => api.delete(`/medicines/${id}`),
  aiSearch: (name) => api.get(`/medicines/ai-search?name=${encodeURIComponent(name)}`),
  aiSave: (data, categoryId) =>
    api.post(`/medicines/ai-save${categoryId ? `?categoryId=${categoryId}` : ''}`, data),
  getAiText: (id, lang = 'uz') => api.get(`/medicines/${id}/ai-explain?lang=${lang}`),
  uploadImage: (id, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post(`/medicines/${id}/image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (id) => api.delete(`/medicines/${id}/image`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const historyApi = {
  getAll: (page = 0, size = 20) => api.get(`/history?page=${page}&size=${size}`),
  clearAll: () => api.delete('/history'),
};

export default api;

// Kategoriya bo'yicha dorilar
export const medicinesByCategoryApi = {
  getByCategory: (categoryId, page = 0) =>
    api.get(`/medicines/search?categoryId=${categoryId}&page=${page}`),
};
