// src/api/usuariosService.js
import api from './cliente';

export const usuariosService = {
  async listar() {
    const { data } = await api.get('/usuarios');
    return data;
  },

  async crear(usuario) {
    const { data } = await api.post('/usuarios', usuario);
    return data;
  },

  async actualizar(id, usuario) {
    const { data } = await api.put(`/usuarios/${id}`, usuario);
    return data;
  },

  async eliminar(id) {
    const { data } = await api.delete(`/usuarios/${id}`);
    return data;
  },

  async reactivar(id) {
    const { data } = await api.patch(`/usuarios/${id}/reactivar`);
    return data;
  },
};