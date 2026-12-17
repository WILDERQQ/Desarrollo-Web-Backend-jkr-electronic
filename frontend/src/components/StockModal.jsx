import { useState, useEffect } from 'react';
import { X, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

export default function StockModal({ abierto, onCerrar, producto, tipo = 'SALIDA', onConfirmar }) {
  const [cantidad, setCantidad] = useState(1);
  const [ubicacion, setUbicacion] = useState('Tienda');
  const [motivo, setMotivo] = useState('');
  const [nota, setNota] = useState('');

  const esEntrada = tipo === 'ENTRADA';

  useEffect(() => {
    if (abierto) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCantidad(1);
      setUbicacion(producto?.ubicacion || 'Tienda');
      // Para entrada: motivo por defecto "Compra"
      // Para salida: motivo por defecto "Merma"
      setMotivo(esEntrada ? 'Compra' : 'Merma');
      setNota('');
    }
  }, [abierto, producto, esEntrada]);

  if (!abierto || !producto) return null;

  const Icono = esEntrada ? ArrowDownCircle : ArrowUpCircle;
  const color = esEntrada ? 'text-jkr-accent-600' : 'text-jkr-danger';
  const bgColor = esEntrada ? 'bg-jkr-accent-600 hover:bg-jkr-accent-700' : 'bg-jkr-danger hover:bg-red-600';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!esEntrada && cantidad > producto.stock) {
      alert(`Stock insuficiente. Disponible: ${producto.stock}`);
      return;
    }
    onConfirmar({ producto, cantidad: Number(cantidad), motivo, nota, ubicacion, tipo });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="flex items-center gap-2">
            <Icono className={`w-5 h-5 ${color}`} />
            <div>
              <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">
                {esEntrada ? 'Aumentar Stock' : 'Registrar Salida'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{producto.nombre}</p>
            </div>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Cantidad */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Cantidad <span className="text-red-500">*</span>
            </label>
            <input type="number" min="1" max={esEntrada ? undefined : producto.stock}
              value={cantidad} onChange={(e) => setCantidad(e.target.value)}
              required className="input-field" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Stock actual: <strong>{producto.stock}</strong>
              {!esEntrada && ` · Máximo a retirar: ${producto.stock}`}
            </p>
          </div>

          {/* Ubicación */}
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

          {/* Motivo (solo para salida o entrada con opciones simples) */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Motivo <span className="text-red-500">*</span>
            </label>
            <select value={motivo} onChange={(e) => setMotivo(e.target.value)} className="input-field">
              {esEntrada ? (
                <>
                  <option value="Compra">Compra a proveedor</option>
                  <option value="Devolucion">Devolución de cliente</option>
                  <option value="Ajuste">Ajuste de inventario</option>
                </>
              ) : (
                <>
                  {/* Venta ELIMINADA de aquí */}
                  <option value="Merma">Merma</option>
                  <option value="Traslado">Traslado</option>
                  <option value="Devolucion">Devolución a proveedor</option>
                  <option value="Ajuste">Ajuste de inventario</option>
                  <option value="Otro">Otro</option>
                </>
              )}
            </select>
          </div>

          {/* Nota (solo para salida, en entrada no aporta) */}
          {!esEntrada && (
            <div>
              <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                Nota (opcional)
              </label>
              <textarea value={nota} onChange={(e) => setNota(e.target.value)}
                rows={2} placeholder="Ej: Se rompió en el taller"
                className="input-field resize-none" />
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
              Cancelar
            </button>
            <button type="submit"
              className={`flex-1 text-white px-4 py-2.5 rounded-lg font-medium ${bgColor}`}>
              {esEntrada ? 'Aumentar' : 'Confirmar Salida'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}