// src/components/VentaPanel.jsx
import { useState } from 'react';
import { X, Minus, Plus, ShoppingCart, Trash2, QrCode, Banknote, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import PagoQRModal from './PagoQRModal';

export default function VentaPanel({ abierto, onCerrar, onConfirmar, cajaAbierta }) {
  const {
    items, cambiarCantidad, quitar, vaciar, total,
    metodoPago, setMetodoPago,
    efectivoRecibido, setEfectivoRecibido,
    cambio,
  } = useCart();
  const [mostrarQR, setMostrarQR] = useState(false);

  if (!abierto) return null;

  const handleConfirmar = () => {
    // Validaciones
    if (items.length === 0) return;
    if (!cajaAbierta) {
      alert('Debes abrir tu caja antes de vender.');
      return;
    }
    if (metodoPago === 'EFECTIVO' && Number(efectivoRecibido) < total) {
      alert('El efectivo recibido es menor al total.');
      return;
    }
    onConfirmar({
      metodoPago,
      efectivoRecibido: metodoPago === 'EFECTIVO' ? Number(efectivoRecibido) : total,
      cambio: metodoPago === 'EFECTIVO' ? cambio : 0,
    });
  };

  const handleCerrar = () => {
    setMostrarQR(false);
    onCerrar();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={handleCerrar} />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-white dark:bg-jkr-dark-800 shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-jkr-accent-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Venta en curso</h2>
          </div>
          <button onClick={handleCerrar} className="p-1.5 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-40" />
              <p className="text-sm">El carrito está vacío</p>
            </div>
          )}

          {items.map((item) => (
            <div key={item.id} className="bg-gray-50 dark:bg-jkr-dark-900/50 rounded-lg p-3">
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-jkr-dark-900 dark:text-white truncate">
                    {item.nombre}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.codigo}</p>
                </div>
                <button
                  onClick={() => quitar(item.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex justify-between items-center mt-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}
                    className="p-2 bg-white dark:bg-jkr-dark-700 border border-gray-300 dark:border-jkr-dark-600 rounded-lg hover:bg-gray-100 dark:hover:bg-jkr-dark-600"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold">{item.cantidad}</span>
                  <button
                    onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}
                    disabled={item.cantidad >= item.stock}
                    className="p-2 bg-white dark:bg-jkr-dark-700 border border-gray-300 dark:border-jkr-dark-600 rounded-lg hover:bg-gray-100 dark:hover:bg-jkr-dark-600 disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="font-bold text-jkr-primary-600">
                  Bs. {(item.precio * item.cantidad).toFixed(2)}
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-right">
                Bs. {item.precio.toFixed(2)} c/u
              </p>
            </div>
          ))}
        </div>

        {/* Panel de cobro */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 dark:border-jkr-dark-700 p-4 space-y-3 bg-gray-50 dark:bg-jkr-dark-900/50">
            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400 font-medium">Total:</span>
              <span className="text-2xl font-bold text-jkr-dark-900 dark:text-white">
                Bs. {total.toFixed(2)}
              </span>
            </div>

            {/* Método de pago */}
            <div>
              <p className="text-sm font-medium text-jkr-dark-900 dark:text-white mb-2">Método de pago</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMetodoPago('EFECTIVO')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg font-medium border-2 transition ${
                    metodoPago === 'EFECTIVO'
                      ? 'border-jkr-accent-600 bg-jkr-accent-50 dark:bg-jkr-accent-900/30 text-jkr-accent-700 dark:text-jkr-accent-300'
                      : 'border-gray-300 dark:border-jkr-dark-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> Efectivo
                </button>
                <button
                  onClick={() => setMetodoPago('QR')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg font-medium border-2 transition ${
                    metodoPago === 'QR'
                      ? 'border-jkr-primary-600 bg-jkr-primary-50 dark:bg-jkr-primary-900/30 text-jkr-primary-700 dark:text-jkr-primary-300'
                      : 'border-gray-300 dark:border-jkr-dark-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <QrCode className="w-4 h-4" /> QR
                </button>
              </div>
            </div>

            {/* Efectivo recibido / cambio */}
            {metodoPago === 'EFECTIVO' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                    Efectivo recibido (Bs.)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={efectivoRecibido}
                    onChange={(e) => setEfectivoRecibido(e.target.value)}
                    className="input-field text-lg font-bold"
                    placeholder="0.00"
                  />
                </div>

                {/* Cambio */}
                {efectivoRecibido !== '' && (
                  <div className={`rounded-lg p-3 flex justify-between items-center ${
                    cambio < 0
                      ? 'bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700'
                      : 'bg-jkr-accent-50 dark:bg-jkr-accent-900/20 border border-jkr-accent-300 dark:border-jkr-accent-700'
                  }`}>
                    <span className={`text-sm font-medium ${
                      cambio < 0 ? 'text-red-700 dark:text-red-300' : 'text-jkr-accent-700 dark:text-jkr-accent-300'
                    }`}>
                      {cambio < 0 ? '⚠️ Falta:' : 'Cambio:'}
                    </span>
                    <span className={`text-xl font-bold ${
                      cambio < 0 ? 'text-red-700 dark:text-red-300' : 'text-jkr-accent-700 dark:text-jkr-accent-300'
                    }`}>
                      Bs. {Math.abs(cambio).toFixed(2)}
                    </span>
                  </div>
                )}
              </>
            )}

            {/* QR */}
            {metodoPago === 'QR' && (
              <button
                onClick={() => setMostrarQR(true)}
                className="w-full flex items-center justify-center gap-2 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium"
              >
                <QrCode className="w-5 h-5" /> Mostrar QR para pago
              </button>
            )}

            {/* Advertencia sin caja */}
            {!cajaAbierta && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-yellow-800 dark:text-yellow-300">
                  Debes abrir tu caja antes de confirmar ventas.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-jkr-dark-700 flex gap-2">
          <button
            onClick={() => { vaciar(); handleCerrar(); }}
            className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmar}
            disabled={
              items.length === 0 ||
              !cajaAbierta ||
              (metodoPago === 'EFECTIVO' && (efectivoRecibido === '' || Number(efectivoRecibido) < total))
            }
            className="flex-1 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white px-4 py-2.5 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirmar Venta
          </button>
        </div>
      </div>

      {/* Modal QR */}
      <PagoQRModal
        abierto={mostrarQR}
        onCerrar={() => setMostrarQR(false)}
        total={total}
      />
    </>
  );
}