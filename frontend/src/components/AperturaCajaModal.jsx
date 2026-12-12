// src/components/AperturaCajaModal.jsx
import { useState } from 'react';
import { X, Wallet } from 'lucide-react';

export default function AperturaCajaModal({ abierto, onCerrar, onConfirmar, vendedorNombre }) {
  const [saldoEfectivo, setSaldoEfectivo] = useState('');
  const [saldoQr, setSaldoQr] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(saldoEfectivo) < 0 || Number(saldoQr) < 0) {
      setError('Los montos no pueden ser negativos');
      return;
    }
    onConfirmar({
      saldoInicialEfectivo: Number(saldoEfectivo) || 0,
      saldoInicialQr: Number(saldoQr) || 0,
      nota,
    });
    // Reset
    setSaldoEfectivo('');
    setSaldoQr('');
    setNota('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-jkr-accent-600" />
            <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">Apertura de Caja</h2>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-300">
            <p className="font-medium">👤 Vendedor: {vendedorNombre}</p>
            <p className="text-xs mt-1">Declara el monto inicial con el que empiezas tu turno.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Saldo inicial en efectivo (Bs.) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={saldoEfectivo}
              onChange={(e) => setSaldoEfectivo(e.target.value)}
              required
              className="input-field"
              placeholder="500.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Saldo inicial en QR (Bs.)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={saldoQr}
              onChange={(e) => setSaldoQr(e.target.value)}
              className="input-field"
              placeholder="0.00"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Si no tienes saldo inicial en QR, deja 0.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Nota (opcional)
            </label>
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              rows={2}
              className="input-field resize-none"
              placeholder="Observaciones de apertura..."
            />
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm p-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
              Cancelar
            </button>
            <button type="submit"
              className="flex-1 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white px-4 py-2.5 rounded-lg font-medium">
              Abrir Caja
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}