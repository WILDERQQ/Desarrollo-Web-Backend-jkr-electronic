// src/components/CierreCajaModal.jsx
import { useState } from 'react';
import { X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useCaja } from '../context/CajaContext';

export default function CierreCajaModal({ abierto, onCerrar, caja, onConfirmar }) {
  const { calcularTotales } = useCaja();
  // ✅ Sin useEffect. La key del componente se encarga de resetear al abrir.
  const [efectivoContado, setEfectivoContado] = useState('');
  const [qrContado, setQrContado] = useState('');
  const [nota, setNota] = useState('');

  const totales = calcularTotales(caja);

  if (!abierto || !caja || !totales) return null;

  const difEfectivo = Number(efectivoContado) - totales.efectivoEsperado;
  const difQr = Number(qrContado) - totales.qrEsperado;
  const hayDiferencia =
    (efectivoContado !== '' && Math.abs(difEfectivo) > 0.01) ||
    (qrContado !== '' && Math.abs(difQr) > 0.01);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmar({
      efectivoContado: Number(efectivoContado) || 0,
      qrContado: Number(qrContado) || 0,
      nota,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-lg max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700 sticky top-0 bg-white dark:bg-jkr-dark-800 z-10">
          <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">Cierre de Caja</h2>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="bg-gray-50 dark:bg-jkr-dark-900/50 rounded-lg p-3 space-y-2 text-sm">
            <p className="font-bold text-jkr-dark-900 dark:text-white mb-2">Resumen del turno</p>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Saldo inicial efectivo:</span>
              <span>Bs. {caja.saldo_inicial_efectivo.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Ventas en efectivo:</span>
              <span className="text-jkr-accent-600">+ Bs. {caja.ventas_efectivo.toFixed(2)}</span>
            </div>
            {totales.ingresos > 0 && (
              <div className="flex justify-between text-gray-700 dark:text-gray-300">
                <span>Ingresos del admin:</span>
                <span className="text-jkr-accent-600">+ Bs. {totales.ingresos.toFixed(2)}</span>
              </div>
            )}
            {totales.retiros > 0 && (
              <div className="flex justify-between text-gray-700 dark:text-gray-300">
                <span>Retiros del admin:</span>
                <span className="text-jkr-danger">- Bs. {totales.retiros.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-jkr-primary-700 dark:text-jkr-primary-400 pt-2 border-t border-gray-200 dark:border-jkr-dark-700">
              <span>EFECTIVO ESPERADO:</span>
              <span>Bs. {totales.efectivoEsperado.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300 pt-2 border-t border-gray-200 dark:border-jkr-dark-700">
              <span>Saldo inicial QR:</span>
              <span>Bs. {caja.saldo_inicial_qr.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Ventas en QR:</span>
              <span className="text-jkr-accent-600">+ Bs. {caja.ventas_qr.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-jkr-primary-700 dark:text-jkr-primary-400 pt-2 border-t border-gray-200 dark:border-jkr-dark-700">
              <span>QR ESPERADO:</span>
              <span>Bs. {totales.qrEsperado.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Efectivo contado (Bs.) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={efectivoContado}
              onChange={(e) => setEfectivoContado(e.target.value)}
              required
              className="input-field"
              placeholder="Monto real en caja"
            />
            {efectivoContado !== '' && (
              <p className={`text-xs mt-1 font-medium ${
                Math.abs(difEfectivo) < 0.01 ? 'text-jkr-accent-600' :
                difEfectivo > 0 ? 'text-blue-600' : 'text-jkr-danger'
              }`}>
                {Math.abs(difEfectivo) < 0.01
                  ? '✅ Cuadra perfectamente'
                  : difEfectivo > 0
                    ? `⚠️ Sobran Bs. ${difEfectivo.toFixed(2)}`
                    : `⚠️ Faltan Bs. ${Math.abs(difEfectivo).toFixed(2)}`}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              QR contado (Bs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={qrContado}
              onChange={(e) => setQrContado(e.target.value)}
              className="input-field"
              placeholder="Monto real en QR"
            />
            {qrContado !== '' && (
              <p className={`text-xs mt-1 font-medium ${
                Math.abs(difQr) < 0.01 ? 'text-jkr-accent-600' :
                difQr > 0 ? 'text-blue-600' : 'text-jkr-danger'
              }`}>
                {Math.abs(difQr) < 0.01
                  ? '✅ Cuadra perfectamente'
                  : difQr > 0
                    ? `⚠️ Sobran Bs. ${difQr.toFixed(2)}`
                    : `⚠️ Faltan Bs. ${Math.abs(difQr).toFixed(2)}`}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Nota de cierre (opcional)
            </label>
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              rows={2}
              className="input-field resize-none"
              placeholder="Observaciones..."
            />
          </div>

          {hayDiferencia && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-800 dark:text-yellow-300">
                <p className="font-medium">Hay diferencias en el arqueo</p>
                <p className="text-xs mt-1">Se registrará la diferencia y se notificará al administrador.</p>
              </div>
            </div>
          )}

          {!hayDiferencia && efectivoContado !== '' && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-800 dark:text-green-300 font-medium">
                Todo cuadra correctamente
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
              Cancelar
            </button>
            <button type="submit"
              className="flex-1 bg-jkr-danger hover:bg-red-600 text-white px-4 py-2.5 rounded-lg font-medium">
              Cerrar Caja
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}