// src/api/movimientosService.js
import api from './cliente';

export const movimientosService = {
  async listar(filtros = {}) {
    const { data } = await api.get('/movimientos', { params: filtros });
    return data;
  },

  async registrarEntrada(dto) {
    const { data } = await api.post('/movimientos', dto);
    return data;
  },

  async registrarVenta(dto) {
    const { data } = await api.post('/movimientos/venta', dto);
    return data;
  },
};