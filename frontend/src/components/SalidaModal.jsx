// src/components/SalidaModal.jsx
import { useState } from 'react';
import { X } from 'lucide-react';

const MOTIVOS = ['Merma', 'Traslado', 'Devolución a proveedor', 'Otro'];

export default function SalidaModal({ producto, onCerrar, onConfirmar }) {
  const [cantidad, setCantidad] = useState(1);
  const [motivo, setMotivo] = useState('Merma');
  const [nota, setNota] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cantidad <= 0 || cantidad > producto.stock) {
      alert(`Cantidad inválida. Stock disponible: ${producto.stock}`);
      return;
    }
    onConfirmar({ producto, cantidad: Number(cantidad), motivo, nota });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div>
            <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">Registrar Salida</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">{producto.nombre}</p>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Cantidad a retirar <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max={producto.stock}
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              required
              className="input-field"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Stock disponible: <strong>{producto.stock}</strong> unidades
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Motivo <span className="text-red-500">*</span>
            </label>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="input-field"
            >
              {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Nota (opcional)
            </label>
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              rows={2}
              placeholder="Ej: Se rompió en el taller"
              className="input-field resize-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-jkr-danger hover:bg-red-600 text-white px-4 py-2.5 rounded-lg font-medium"
            >
              Confirmar Salida
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}