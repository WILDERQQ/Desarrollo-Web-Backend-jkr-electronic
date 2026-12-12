// src/pages/Reportes.jsx
import { useState } from 'react';
import {
  FileText, Download, AlertTriangle, ArrowLeftRight,
  Store, Warehouse, Layers, Calendar, Eye, X
} from 'lucide-react';
import { productosMock } from '../data/productos';
import { useMovimientos } from '../context/MovimientosContext';
import {
  generarInventarioActual,
  generarBajoStock,
  generarMovimientosFecha,
} from '../utils/generarReporte';

const UBICACIONES = [
  { id: 'tienda', label: 'Tienda', icon: Store, color: 'bg-blue-600 hover:bg-blue-700' },
  { id: 'almacen', label: 'Almacén', icon: Warehouse, color: 'bg-purple-600 hover:bg-purple-700' },
  { id: 'ambos', label: 'Ambos', icon: Layers, color: 'bg-jkr-accent-600 hover:bg-jkr-accent-700' },
];

export default function Reportes() {
  const { movimientos } = useMovimientos();
  const [toast, setToast] = useState(null);
  const [preview, setPreview] = useState(null);
  const [rangoFechas, setRangoFechas] = useState({
    inicio: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    fin: new Date().toISOString().split('T')[0],
  });

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    setTimeout(() => setToast(null), 3000);
  };

  // Generar reporte
  const handleGenerar = (tipo, ubicacion) => {
    if (tipo === 'movimientos') {
      if (!rangoFechas.inicio || !rangoFechas.fin) {
        mostrarToast('Selecciona un rango de fechas válido');
        return;
      }
      generarMovimientosFecha(movimientos, ubicacion, rangoFechas.inicio, rangoFechas.fin);
      mostrarToast(`Reporte de movimientos (${ubicacion}) generado`);
    } else if (tipo === 'inventario') {
      generarInventarioActual(productosMock, ubicacion);
      mostrarToast(`Inventario actual (${ubicacion}) generado`);
    } else if (tipo === 'bajo-stock') {
      generarBajoStock(productosMock, ubicacion);
      mostrarToast(`Reporte de bajo stock (${ubicacion}) generado`);
    }
  };

  // Vista previa
  const handlePreview = (tipo) => {
    if (tipo === 'inventario') {
      const total = productosMock.reduce((s, p) => s + p.precio * p.stock, 0);
      setPreview({
        titulo: 'Inventario Actual',
        data: productosMock.map((p) => ({
          codigo: p.codigo,
          nombre: p.nombre,
          ubicacion: p.ubicacion,
          stock: p.stock,
          precio: p.precio,
          subtotal: p.precio * p.stock,
        })),
        resumen: `Total productos: ${productosMock.length} · Valor: Bs. ${total.toFixed(2)}`,
      });
    } else if (tipo === 'bajo-stock') {
      const bajos = productosMock.filter((p) => p.stock < p.stockMinimo);
      setPreview({
        titulo: 'Productos con Bajo Stock',
        data: bajos.map((p) => ({
          codigo: p.codigo,
          nombre: p.nombre,
          ubicacion: p.ubicacion,
          stock: p.stock,
          minimo: p.stockMinimo,
          faltan: p.stockMinimo - p.stock,
        })),
        resumen: `Total productos con bajo stock: ${bajos.length}`,
      });
    } else if (tipo === 'movimientos') {
      setPreview({
        titulo: 'Movimientos por Fecha',
        data: movimientos.slice(0, 10).map((m) => ({
          fecha: new Date(m.fecha).toLocaleDateString('es-ES'),
          tipo: m.tipo,
          producto: m.producto,
          cantidad: m.cantidad,
          motivo: m.motivo,
        })),
        resumen: `Mostrando los últimos 10 movimientos de ${movimientos.length} totales`,
      });
    }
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
          <button
            onClick={() => handlePreview('inventario')}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded-lg"
            title="Vista previa"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {UBICACIONES.map((u) => (
            <button
              key={u.id}
              onClick={() => handleGenerar('inventario', u.id)}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Download className="w-4 h-4 ml-auto sm:ml-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Tarjeta 2: Productos con Bajo Stock */}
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
          <button
            onClick={() => handlePreview('bajo-stock')}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded-lg"
            title="Vista previa"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {UBICACIONES.map((u) => (
            <button
              key={u.id}
              onClick={() => handleGenerar('bajo-stock', u.id)}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Download className="w-4 h-4 ml-auto sm:ml-0" />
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
          <button
            onClick={() => handlePreview('movimientos')}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded-lg"
            title="Vista previa"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>

        {/* Selector de fechas */}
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
              onClick={() => handleGenerar('movimientos', u.id)}
              className={`flex items-center justify-center gap-2 ${u.color} text-white px-3 py-2.5 rounded-lg text-sm font-medium transition`}
            >
              <u.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{u.label}</span>
              <Download className="w-4 h-4 ml-auto sm:ml-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Nota informativa */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          💡 <strong>Nota:</strong> Los reportes se descargan como archivo de texto con los datos estructurados.
          En la siguiente fase (con backend) se generarán como PDF con formato profesional.
        </p>
      </div>

      {/* Modal Vista Previa */}
      {preview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-jkr-dark-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <div>
                <h2 className="font-bold text-jkr-dark-900 dark:text-white">
                  Vista previa: {preview.titulo}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">{preview.resumen}</p>
              </div>
              <button
                onClick={() => setPreview(null)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {preview.data.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No hay datos para mostrar</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-jkr-dark-900/50">
                      <tr>
                        {Object.keys(preview.data[0]).map((k) => (
                          <th key={k} className="text-left px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 uppercase">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.data.map((row, i) => (
                        <tr key={i} className="border-t border-gray-100 dark:border-jkr-dark-700">
                          {Object.values(row).map((v, j) => (
                            <td key={j} className="px-3 py-2 text-gray-700 dark:text-gray-300">
                              {typeof v === 'number' ? v.toFixed(2) : v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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