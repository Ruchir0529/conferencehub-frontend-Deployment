import axios from 'axios';

// Uses VITE_API_URL env variable in production (set in Vercel dashboard)
// Falls back to localhost for local development
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({ baseURL: BASE_URL });

// Inject JWT token on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('ch_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Session helpers ──────────────────────────────────────────────
export const getToken   = () => localStorage.getItem('ch_token');
export const getUser    = () => JSON.parse(localStorage.getItem('ch_user') || 'null');
export const isLoggedIn = () => !!getToken();
export const isAdmin    = () => getUser()?.role === 'ADMIN';

export const saveSession = (data) => {
  localStorage.setItem('ch_token', data.token);
  localStorage.setItem('ch_user', JSON.stringify({
    id: data.id, name: data.name, email: data.email, role: data.role
  }));
};

export const clearSession = () => {
  localStorage.removeItem('ch_token');
  localStorage.removeItem('ch_user');
};

// ── Auth ─────────────────────────────────────────────────────────
export const Auth = {
  login:  (email, password) => api.post('/auth/login', { email, password }),
  signup: (payload)         => api.post('/auth/signup', payload),
};

// ── Profile ──────────────────────────────────────────────────────
export const Profile = {
  get:            ()        => api.get('/profile'),
  update:         (payload) => api.put('/profile', payload),
  changePassword: (payload) => api.post('/profile/change-password', payload),
};

// ── Conferences ──────────────────────────────────────────────────
export const Conferences = {
  getAll:    ()        => api.get('/conferences'),
  getActive: ()        => api.get('/conferences/active'),
  getOne:    (id)      => api.get(`/conferences/${id}`),
  create:    (payload) => api.post('/conferences', payload),
  update:    (id, p)   => api.put(`/conferences/${id}`, p),
  setStatus: (id, s)   => api.patch(`/conferences/${id}/status?status=${s}`),
  delete:    (id)      => api.delete(`/conferences/${id}`),
};

// ── Sessions ─────────────────────────────────────────────────────
export const Sessions = {
  byConference: (cid)     => api.get(`/sessions/conference/${cid}`),
  create:       (payload) => api.post('/sessions', payload),
  update:       (id, p)   => api.put(`/sessions/${id}`, p),
  delete:       (id)      => api.delete(`/sessions/${id}`),
};

// ── Registrations ────────────────────────────────────────────────
export const Registrations = {
  register:     (confId) => api.post(`/registrations/register/${confId}`),
  mine:         ()       => api.get('/registrations/my'),
  cancel:       (id)     => api.delete(`/registrations/${id}`),
  byConference: (cid)    => api.get(`/registrations/conference/${cid}`),
  all:          ()       => api.get('/registrations'),
};

// ── Papers ───────────────────────────────────────────────────────
export const Papers = {
  submit:       (formData)   => api.post('/papers', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  mine:         ()           => api.get('/papers/my'),
  getOne:       (id)         => api.get(`/papers/${id}`),
  all:          ()           => api.get('/papers'),
  byConference: (cid)        => api.get(`/papers/conference/${cid}`),
  setStatus:    (id, status) => api.patch(`/papers/${id}/status?status=${status}`),
  delete:       (id)         => api.delete(`/papers/${id}`),
  downloadUrl:  (id)         => `${BASE_URL}/papers/${id}/download`,
};

// ── Reviews ──────────────────────────────────────────────────────
export const Reviews = {
  assign:  (payload) => api.post('/reviews/assign', payload),
  submit:  (id, p)   => api.put(`/reviews/${id}`, p),
  byPaper: (pid)     => api.get(`/reviews/paper/${pid}`),
  mine:    ()        => api.get('/reviews/my'),
  all:     ()        => api.get('/reviews'),
};

// ── Admin ─────────────────────────────────────────────────────────
export const Admin = {
  dashboard: ()         => api.get('/admin/dashboard'),
  users:     ()         => api.get('/admin/users'),
  deleteUser:(id)       => api.delete(`/admin/users/${id}`),
  setRole:   (id, role) => api.patch(`/admin/users/${id}/role?role=${role}`),
};

export default api;
