import api from './cliente';

export const productosService = {
  async listar(ubicacion = 'ambos') {
    const { data } = await api.get('/productos', { params: { ubicacion } });
    return data;
  },

  async crear(producto) {
    const { data } = await api.post('/productos', producto);
    return data;
  },

  async actualizar(id, producto) {
    const { data } = await api.put(`/productos/${id}`, producto);
    return data;
  },

  async eliminar(id) {
    const { data } = await api.delete(`/productos/${id}`);
    return data;
  },

  async aumentarStock(id, cantidad) {
    const { data } = await api.patch(`/productos/${id}/aumentar-stock`, { cantidad });
    return data;
  },
};