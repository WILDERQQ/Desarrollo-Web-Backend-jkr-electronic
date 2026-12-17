// src/pages/Movimientos.jsx
import { useState, useEffect, useCallback } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Filter, Search } from 'lucide-react';
import { movimientosService } from '../api/movimientosService';

export default function Movimientos() {
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');

  const cargarMovimientos = useCallback(async () => {
    try {
      setCargando(true);
      const filtros = {};
      if (filtroTipo !== 'TODOS') filtros.tipo = filtroTipo;
      const data = await movimientosService.listar(filtros);
      setMovimientos(data);
    } catch {
      // silencioso
    } finally {
      setCargando(false);
    }
  }, [filtroTipo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarMovimientos();
  }, [cargarMovimientos]);

  const filtrados = movimientos.filter((m) => {
    const nombre = m.producto?.nombre || m.productoNombre || '';
    const codigo = m.producto?.codigo || '';
    const usuario = m.usuario?.nombre || '';
    return (
      nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
      usuario.toLowerCase().includes(busqueda.toLowerCase())
    );
  });

  const formatearFecha = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white mb-4 sm:mb-6">
        Movimientos de Inventario
      </h1>

      <div className="card p-3 sm:p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              placeholder="Buscar por producto, código o usuario..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <div className="flex gap-2 items-center">
            <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
            <div className="flex gap-1 bg-gray-100 dark:bg-jkr-dark-900 rounded-lg p-1">
              {['TODOS', 'ENTRADA', 'SALIDA'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFiltroTipo(t)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    filtroTipo === t
                      ? 'bg-white dark:bg-jkr-dark-700 text-jkr-primary-600 dark:text-jkr-primary-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {t === 'TODOS' ? 'Todos' : t === 'ENTRADA' ? 'Entradas' : 'Salidas'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="p-12 text-center text-gray-400">Cargando movimientos...</div>
      ) : (
        <div className="card overflow-hidden">
          {/* Móvil */}
          <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
            {filtrados.map((m) => (
              <div key={m.id} className="p-4">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {m.tipo === 'ENTRADA' ? (
                      <ArrowDownCircle className="w-5 h-5 text-jkr-accent-600 flex-shrink-0" />
                    ) : (
                      <ArrowUpCircle className="w-5 h-5 text-jkr-danger flex-shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-jkr-dark-900 dark:text-white truncate">
                        {m.producto?.nombre || m.productoNombre || 'Producto'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {m.producto?.codigo || ''}
                      </p>
                    </div>
                  </div>
                  <span className={`flex-shrink-0 px-2 py-0.5 rounded text-xs font-bold ${
                    m.tipo === 'ENTRADA'
                      ? 'bg-jkr-accent-100 text-jkr-accent-800 dark:bg-jkr-accent-900/40 dark:text-jkr-accent-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                  }`}>
                    {m.tipo}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Cantidad</p>
                    <p className="font-bold text-jkr-dark-900 dark:text-white">{m.cantidad}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Precio</p>
                    <p className="font-medium text-gray-700 dark:text-gray-300">Bs. {Number(m.precio || 0).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Usuario</p>
                    <p className="font-medium text-gray-700 dark:text-gray-300 truncate">{m.usuario?.nombre || '—'}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{formatearFecha(m.fecha)}</p>
              </div>
            ))}
            {filtrados.length === 0 && (
              <p className="text-center py-8 text-gray-400 text-sm">Sin movimientos</p>
            )}
          </div>

          {/* Escritorio */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-jkr-accent-300 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                <tr>
                  <th className="text-left px-4 py-3">Tipo</th>
                  <th className="text-left px-4 py-3">Producto</th>
                  <th className="text-right px-4 py-3">Cantidad</th>
                  <th className="text-right px-4 py-3">Precio</th>
                  <th className="text-left px-4 py-3">Motivo</th>
                  <th className="text-left px-4 py-3">Usuario</th>
                  <th className="text-left px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((m) => (
                  <tr key={m.id} className="border-t border-gray-200 dark:border-jkr-dark-700 hover:bg-gray-50 dark:hover:bg-jkr-dark-700/50">
                    <td className="px-4 py-3">
                      {m.tipo === 'ENTRADA' ? (
                        <span className="badge-success flex items-center gap-1 w-fit">
                          <ArrowDownCircle className="w-3 h-3" /> {m.tipo}
                        </span>
                      ) : (
                        <span className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 w-fit">
                          <ArrowUpCircle className="w-3 h-3" /> {m.tipo}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-jkr-dark-900 dark:text-white">{m.producto?.nombre || '—'}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">{m.producto?.codigo || ''}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-jkr-dark-900 dark:text-white">{m.cantidad}</td>
                    <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">Bs. {Number(m.precio || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{m.motivo}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{m.usuario?.nombre || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{formatearFecha(m.fecha)}</td>
                  </tr>
                ))}
                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-gray-400">Sin movimientos</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}