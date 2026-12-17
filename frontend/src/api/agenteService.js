import api from './cliente';

export const agenteService = {
  async consultar(pregunta, sessionId) {
    const { data } = await api.post('/agente/consultar', { pregunta, sessionId });
    return data;
  },
  async recomendaciones() {
    const { data } = await api.get('/agente/recomendaciones');
    return data;
  },
  async notificarStockBajo() {
    const { data } = await api.post('/agente/notificar-stock-bajo');
    return data;
  },
};