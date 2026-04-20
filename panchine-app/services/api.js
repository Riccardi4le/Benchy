import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cambia con il tuo IP locale (o URL di produzione)
// In sviluppo con Expo: usa l'IP della tua macchina (es. http://192.168.1.100:5000)
const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: aggiunge il token JWT ad ogni richiesta
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor: gestione errori globale
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token scaduto → rimuovi e forza logout
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ────────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ─── BENCHES ─────────────────────────────────────────────────────────────────

export const benchesAPI = {
  getAll: (params = {}) => api.get('/benches', { params }),
  getMap: () => api.get('/benches/map'),
  getById: (id) => api.get(`/benches/${id}`),
  create: (formData) =>
    api.post('/benches', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.put(`/benches/${id}`, data),
  delete: (id) => api.delete(`/benches/${id}`),
  toggleLike: (id) => api.post(`/benches/${id}/like`),
  getByUser: (userId) => api.get(`/benches/user/${userId}`),
};

export default api;
