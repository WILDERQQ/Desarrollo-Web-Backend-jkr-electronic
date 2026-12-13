// src/api/reportesService.js
import api from './cliente';

export const reportesService = {
  // Devuelve un Blob (PDF) para mostrar en el iframe
  async obtenerPDF(tipo, { ubicacion = 'ambos', desde, hasta } = {}) {
    const params = { ubicacion };
    if (desde) params.desde = desde;
    if (hasta) params.hasta = hasta;

    const { data } = await api.get(`/reportes/${tipo}`, {
      params,
      responseType: 'blob',
    });
    return data; // Blob
  },

  // Descarga el PDF directamente
  async descargarPDF(tipo, { ubicacion = 'ambos', desde, hasta } = {}) {
    const blob = await this.obtenerPDF(tipo, { ubicacion, desde, hasta });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tipo}-${ubicacion}-${Date.now()}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  },
};