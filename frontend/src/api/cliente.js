// src/api/cliente.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
});

// Interceptor: agrega el token JWT a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jkr-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: si el backend responde 401, cerrar sesión
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';

    // 👇 EXCLUIR el login: si el 401 viene de /auth/login,
    // NO redirigir (es solo credenciales incorrectas).
    const esLogin = url.includes('/auth/login');

    if (error.response?.status === 401 && !esLogin) {
      // Token expirado o inválido → limpiar y redirigir
      localStorage.removeItem('jkr-token');
      localStorage.removeItem('jkr-usuario');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;