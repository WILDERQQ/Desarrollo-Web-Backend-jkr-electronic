// src/pages/Reportes.jsx
import { useState } from 'react';
import {
  FileText, Download, AlertTriangle, ArrowLeftRight,
  Store, Warehouse, Layers, Calendar, Eye, X,
} from 'lucide-react';
import { reportesService } from '../api/reportesService';

const UBICACIONES = [
  { id: 'tienda', label: 'Tienda', icon: Store, color: 'bg-blue-600 hover:bg-blue-700' },
  { id: 'almacen', label: 'Almacén', icon: Warehouse, color: 'bg-purple-600 hover:bg-purple-700' },
  { id: 'ambos', label: 'Ambos', icon: Layers, color: 'bg-jkr-accent-600 hover:bg-jkr-accent-700' },
];

export default function Reportes() {
  const [toast, setToast] = useState(null);
  const [preview, setPreview] = useState(null); // { tipo, ubicacion, blobUrl }
  const [cargando, setCargando] = useState(false);
  const [rangoFechas, setRangoFechas] = useState(() => {
    const hoy = new Date();
    const hace7dias = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);
    return {
      inicio: hace7dias.toISOString().split('T')[0],
      fin: hoy.toISOString().split('T')[0],
    };
  });

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    setTimeout(() => setToast(null), 3000);
  };

  // 👇 Vista previa: descarga el PDF como blob y lo muestra en el iframe
  const handlePreview = async (tipo, ubicacion) => {
    if (tipo === 'movimientos' && (!rangoFechas.inicio || !rangoFechas.fin)) {
      mostrarToast('Selecciona un rango de fechas válido');
      return;
    }
    setCargando(true);
    try {
      const blob = await reportesService.obtenerPDF(tipo, {
        ubicacion,
        desde: tipo === 'movimientos' ? rangoFechas.inicio : undefined,
        hasta: tipo === 'movimientos' ? rangoFechas.fin : undefined,
      });
      const blobUrl = URL.createObjectURL(blob);
      setPreview({ tipo, ubicacion, blobUrl });
    } catch {
      mostrarToast('Error al generar el PDF');
    } finally {
      setCargando(false);
    }
  };

  // 👇 Descargar desde la vista previa
  const handleDescargar = async () => {
    if (!preview) return;
    try {
      await reportesService.descargarPDF(preview.tipo, {
        ubicacion: preview.ubicacion,
        desde: preview.tipo === 'movimientos' ? rangoFechas.inicio : undefined,
        hasta: preview.tipo === 'movimientos' ? rangoFechas.fin : undefined,
      });
      mostrarToast('Reporte descargado');
    } catch {
      mostrarToast('Error al descargar');
    }
  };

  // 👇 Cerrar preview y liberar el blob
  const cerrarPreview = () => {
    if (preview?.blobUrl) URL.revokeObjectURL(preview.blobUrl);
    setPreview(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">
          Reportes
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Genera reportes por ubicación: Tienda, Almacén o Ambos
        </p>
      </div>

      {/* Tarjeta 1: Inventario Actual */}
      <div className="card p-5 mb-4">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-jkr-primary-100 dark:bg-jkr-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-jkr-primary-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Inventario Actual</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Lista completa de productos con stock, precio y valor total.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {UBICACIONES.map((u) => (
            <button
              key={u.id}
              onClick={() => handlePreview('inventario', u.id)}
              disabled={cargando}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Eye className="w-4 h-4 ml-auto sm:ml-0" />
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Haz clic para ver el PDF en pantalla. Desde la vista previa puedes descargarlo.
        </p>
      </div>

      {/* Tarjeta 2: Bajo Stock */}
      <div className="card p-5 mb-4">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Productos con Bajo Stock</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Productos que necesitan reabastecimiento urgente.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {UBICACIONES.map((u) => (
            <button
              key={u.id}
              onClick={() => handlePreview('bajo-stock', u.id)}
              disabled={cargando}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Eye className="w-4 h-4 ml-auto sm:ml-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Tarjeta 3: Movimientos por Fecha */}
      <div className="card p-5 mb-4">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <ArrowLeftRight className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Movimientos por Fecha</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Entradas y salidas en un rango de fechas específico.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Fecha inicio
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={rangoFechas.inicio}
                onChange={(e) => setRangoFechas({ ...rangoFechas, inicio: e.target.value })}
                className="input-field pl-9 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Fecha fin
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={rangoFechas.fin}
                onChange={(e) => setRangoFechas({ ...rangoFechas, fin: e.target.value })}
                className="input-field pl-9 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {UBICACIONES.map((u) => (
            <button
              key={u.id}
              onClick={() => handlePreview('movimientos', u.id)}
              disabled={cargando}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Eye className="w-4 h-4 ml-auto sm:ml-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Modal vista previa del PDF */}
      {preview && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-jkr-dark-800 rounded-xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <h2 className="font-bold text-jkr-dark-900 dark:text-white">
                Vista previa: {preview.tipo} ({preview.ubicacion})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={handleDescargar}
                  className="flex items-center gap-2 px-3 py-2 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg text-sm font-medium"
                >
                  <Download className="w-4 h-4" /> Descargar PDF
                </button>
                <button
                  onClick={cerrarPreview}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={preview.blobUrl}
              className="flex-1 w-full"
              title="Vista previa del PDF"
            />
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg bg-jkr-accent-600 text-white">
          {toast}
        </div>
      )}
    </div>
  );
}