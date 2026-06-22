import axios from 'axios';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401 && typeof window !== 'undefined') {
    localStorage.clear(); window.location.href = '/login';
  }
  return Promise.reject(err);
});

export const authApi = {
  login: (phone, password) => api.post('/auth/login', { phone, password }),
  register: (data) => api.post('/auth/register', data),
};

export const medicineApi = {
  search: (q, page = 0) => api.get(`/medicines/search?q=${encodeURIComponent(q)}&page=${page}&size=15`),
  getById: (id) => api.get(`/medicines/${id}`),
  getByBarcode: (b) => api.get(`/medicines/barcode/${b}`),
  getAiText: (id, lang='uz') => api.get(`/medicines/${id}/ai-explain?lang=${lang}`),
  aiSearch: (name) => api.get(`/medicines/ai-search?name=${encodeURIComponent(name)}`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getMedicines: (id) => api.get(`/medicines/by-category/${id}?page=0&size=20`),
};

export const historyApi = {
  getMy: (page=0) => api.get(`/history/my?page=${page}&size=20`),
  clearMy: () => api.delete('/history/my'),
};

export const reminderApi = {
  getAll: () => api.get('/reminders'),
  create: (data) => api.post('/reminders', data),
  delete: (id) => api.delete(`/reminders/${id}`),
  toggle: (id) => api.patch(`/reminders/${id}/toggle`),
};

export const userApi = {
  getProfile: () => api.get('/users/me'),
  update: (data) => api.put('/users/me', data),
};

export const pharmacyApi = {
  getByMedicine: (medicineId) => api.get(`/pharmacies/by-medicine/${medicineId}`),
};

export default api;
