// src/components/SalidaPanel.jsx
import { useState } from 'react';
import { X, Minus, Plus, Trash2, ArrowUpCircle } from 'lucide-react';
import { useSalidas } from '../context/SalidasContext';

const MOTIVOS = ['Merma', 'Traslado', 'Devolución a proveedor', 'Ajuste de inventario', 'Otro'];

export default function SalidaPanel({ abierto, onCerrar, onConfirmar }) {
  const { items, cambiarCantidad, quitar, vaciar, totalItems } = useSalidas();

  // 👇 Estado GLOBAL para toda la salida
  const [motivo, setMotivo] = useState('Merma');
  const [ubicacion, setUbicacion] = useState('Tienda');
  const [nota, setNota] = useState('');

  if (!abierto) return null;

  const handleConfirmar = () => {
    if (items.length === 0) return;
    onConfirmar(items, { motivo, ubicacion, nota });
    setMotivo('Merma');
    setUbicacion('Tienda');
    setNota('');
  };

  const handleCancelar = () => {
    vaciar();
    setMotivo('Merma');
    setUbicacion('Tienda');
    setNota('');
    onCerrar();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-white dark:bg-jkr-dark-800 shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5 text-jkr-danger" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Salidas pendientes ({totalItems})</h2>
          </div>
          <button onClick={onCerrar} className="p-1.5 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <ArrowUpCircle className="w-12 h-12 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No hay salidas pendientes</p>
            </div>
          )}

          {items.map((item) => (
            <div key={item.id} className="bg-gray-50 dark:bg-jkr-dark-900/50 rounded-lg p-3">
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-jkr-dark-900 dark:text-white truncate">{item.nombre}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.codigo}</p>
                </div>
                <button onClick={() => quitar(item.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex justify-between items-center mt-2">
                <div className="flex items-center gap-1">
                  <button onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}
                    className="p-2 bg-white dark:bg-jkr-dark-700 border border-gray-300 dark:border-jkr-dark-600 rounded-lg hover:bg-gray-100 dark:hover:bg-jkr-dark-600">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold">{item.cantidad}</span>
                  <button onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}
                    disabled={item.cantidad >= item.stock}
                    className="p-2 bg-white dark:bg-jkr-dark-700 border border-gray-300 dark:border-jkr-dark-600 rounded-lg hover:bg-gray-100 dark:hover:bg-jkr-dark-600 disabled:opacity-40">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Stock: {item.stock}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Formulario global */}
        <div className="p-4 border-t border-gray-200 dark:border-jkr-dark-700 space-y-3 bg-gray-50 dark:bg-jkr-dark-900/50">
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Motivo <span className="text-red-500">*</span>
            </label>
            <select value={motivo} onChange={(e) => setMotivo(e.target.value)} className="input-field">
              {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Ubicación <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['Tienda', 'Almacén'].map((u) => (
                <button key={u} type="button" onClick={() => setUbicacion(u)}
                  className={`px-3 py-2 rounded-lg font-medium border-2 transition ${
                    ubicacion === u
                      ? 'border-jkr-primary-600 bg-jkr-primary-50 dark:bg-jkr-primary-900/30 text-jkr-primary-700 dark:text-jkr-primary-300'
                      : 'border-gray-300 dark:border-jkr-dark-600 text-gray-700 dark:text-gray-300'
                  }`}>{u}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Nota (opcional)
            </label>
            <input type="text" value={nota} onChange={(e) => setNota(e.target.value)}
              placeholder="Ej: Se rompió en el taller" className="input-field text-sm" />
          </div>
        </div>

        {/* Botones */}
        <div className="p-4 border-t border-gray-200 dark:border-jkr-dark-700 flex gap-2">
          <button onClick={handleCancelar}
            className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
            Cancelar
          </button>
          <button onClick={handleConfirmar} disabled={items.length === 0}
            className="flex-1 bg-jkr-danger hover:bg-red-600 text-white px-4 py-2.5 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed">
            Confirmar Salidas
          </button>
        </div>
      </div>
    </>
  );
}