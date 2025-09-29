import axios from 'axios';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const api = axios.create({ baseURL: BASE });

export const fetchProducts = () => api.get('/api/products').then(r=>r.data);
export const createCheckoutSession = (items) => api.post('/api/checkout/create-session', { items }).then(r=>r.data);

export const login = (email,password) => api.post('/api/auth/login',{email,password}).then(r=>r.data);

export const adminList = (token) => api.get('/api/admin/products', { headers: { Authorization: 'Bearer '+token } }).then(r=>r.data);
export const adminCreate = (token, data) => api.post('/api/admin/products', data, { headers: { Authorization: 'Bearer '+token } }).then(r=>r.data);
export const adminUpdate = (token, id, data) => api.put('/api/admin/products/'+id, data, { headers: { Authorization: 'Bearer '+token } }).then(r=>r.data);
export const adminDelete = (token, id) => api.delete('/api/admin/products/'+id, { headers: { Authorization: 'Bearer '+token } }).then(r=>r.data);

export const adminUpload = (token, file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/api/admin/upload', fd, { headers: { Authorization: 'Bearer '+token, 'Content-Type': 'multipart/form-data' } }).then(r=>r.data);
}

// cart persistence
export const saveCart = (token, items) => api.post('/api/cart/save', { token, items }).then(r=>r.data);
export const fetchCart = (token) => api.get('/api/cart/'+token).then(r=>r.data);

// orders
export const createOrder = (payload) => api.post('/api/orders', payload).then(r=>r.data);
