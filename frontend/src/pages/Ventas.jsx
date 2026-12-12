// src/pages/Ventas.jsx
import { useState } from 'react';
import { Search, ShoppingBag, Banknote, QrCode } from 'lucide-react';
import { useMovimientos } from '../context/MovimientosContext';

export default function Ventas() {
  const { movimientos } = useMovimientos();
  const [busqueda, setBusqueda] = useState('');

  // Solo ventas (salidas con motivo Venta)
  const ventas = movimientos.filter((m) => m.tipo === 'SALIDA' && m.motivo === 'Venta');

  const filtradas = ventas.filter((m) =>
    m.producto.toLowerCase().includes(busqueda.toLowerCase()) ||
    m.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
    m.usuario.toLowerCase().includes(busqueda.toLowerCase())
  );

  const totalVentas = filtradas.reduce((sum, m) => sum + (m.cantidad * (m.precio || 0)), 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">Historial de Ventas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{filtradas.length} ventas registradas</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              placeholder="Buscar por producto, código o vendedor..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-field pl-9"
            />
          </div>
        </div>

        {/* Móvil */}
        <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
          {filtradas.map((m) => (
            <div key={m.id} className="p-4">
              <div className="flex justify-between items-start gap-2 mb-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <ShoppingBag className="w-5 h-5 text-jkr-accent-600 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-jkr-dark-900 dark:text-white truncate">{m.producto}</p>
                    <p className="text-xs text-gray-500 font-mono">{m.codigo}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Cantidad</p>
                  <p className="font-bold">{m.cantidad}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Total</p>
                  <p className="font-bold text-jkr-accent-600">Bs. {((m.precio || 0) * m.cantidad).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Vendedor</p>
                  <p className="font-medium truncate">{m.usuario}</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(m.fecha).toLocaleString('es-ES')}
              </p>
            </div>
          ))}
          {filtradas.length === 0 && (
            <p className="text-center py-8 text-gray-400 text-sm">Sin ventas registradas</p>
          )}
        </div>

        {/* Escritorio */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
              <tr>
                <th className="text-left px-4 py-3">Producto</th>
                <th className="text-left px-4 py-3">Código</th>
                <th className="text-right px-4 py-3">Cantidad</th>
                <th className="text-right px-4 py-3">Precio</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Vendedor</th>
                <th className="text-left px-4 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((m) => (
                <tr key={m.id} className="border-t border-gray-200 dark:border-jkr-dark-700 hover:bg-gray-50 dark:hover:bg-jkr-dark-700/50">
                  <td className="px-4 py-3 font-medium text-jkr-dark-900 dark:text-white">{m.producto}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">{m.codigo}</td>
                  <td className="px-4 py-3 text-right font-bold">{m.cantidad}</td>
                  <td className="px-4 py-3 text-right">Bs. {(m.precio || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-bold text-jkr-accent-600">
                    Bs. {((m.precio || 0) * m.cantidad).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{m.usuario}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                    {new Date(m.fecha).toLocaleString('es-ES')}
                  </td>
                </tr>
              ))}
              {filtradas.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-400">Sin ventas registradas</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total */}
        {filtradas.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-jkr-dark-700 bg-gray-50 dark:bg-jkr-dark-900/50 flex justify-between items-center">
            <span className="font-medium text-gray-700 dark:text-gray-300">Total vendido:</span>
            <span className="text-xl font-bold text-jkr-accent-600">Bs. {totalVentas.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}