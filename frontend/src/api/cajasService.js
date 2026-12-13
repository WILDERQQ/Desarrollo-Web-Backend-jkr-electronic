// src/api/cajasService.js
import api from './cliente';

export const cajasService = {
  async miCaja() {
    const { data } = await api.get('/cajas/mi-caja');
    return data; // null si no hay caja abierta
  },

  async abrir(dto) {
    const { data } = await api.post('/cajas/abrir', dto);
    return data;
  },

  async cerrar(id, dto) {
    const { data } = await api.post(`/cajas/cerrar/${id}`, dto);
    return data;
  },

  async listar() {
    const { data } = await api.get('/cajas');
    return data;
  },
};