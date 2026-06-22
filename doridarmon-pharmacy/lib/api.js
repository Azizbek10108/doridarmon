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
};

export const pharmacyApi = {
  getMy: () => api.get('/pharmacies/my'),
  create: (data) => api.post('/pharmacies', data),
  update: (id, data) => api.put(`/pharmacies/${id}`, data),
  delete: (id) => api.delete(`/pharmacies/${id}`),
  uploadImage: (id, file) => {
    const fd = new FormData(); fd.append('image', file);
    return api.post(`/pharmacies/${id}/image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getInventory: (pharmacyId) => api.get(`/pharmacies/${pharmacyId}/medicines`),
  addMedicine: (pharmacyId, data) => api.post(`/pharmacies/${pharmacyId}/medicines`, data),
  removeMedicine: (pharmacyId, medicineId) =>
    api.delete(`/pharmacies/${pharmacyId}/medicines/${medicineId}`),
};

export const medicineApi = {
  search: (q, page = 0) => api.get(`/medicines/search?q=${encodeURIComponent(q)}&page=${page}&size=15`),
  create: (data) => api.post('/medicines', data),
  aiSearch: (name) => api.get(`/medicines/ai-search?name=${encodeURIComponent(name)}`),
  uploadImage: (id, file) => {
    const fd = new FormData(); fd.append('file', file);
    return api.post(`/medicines/${id}/image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
};

export default api;
