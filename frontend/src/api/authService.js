// src/api/authService.js
import api from './cliente';

export const authService = {
  async getCaptcha() {
    const { data } = await api.get('/captcha');
    return data;
  },

  async login(email, password, captchaId, captchaText) {
    // 👇 No atrapamos el error, dejamos que se propague tal cual viene del backend
    const { data } = await api.post('/auth/login', {
      email,
      password,
      captchaId,
      captchaText,
    });
    return data;
  },

  async logout() {
    await api.post('/auth/logout');
  },

  async solicitarRecuperacion(email) {
    const { data } = await api.post('/auth/recuperar', { email });
    return data;
  },

  async resetPassword(email, codigo, nuevaPassword) {
    const { data } = await api.post('/auth/reset', { email, codigo, nuevaPassword });
    return data;
  },
};