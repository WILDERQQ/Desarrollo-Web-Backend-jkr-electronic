// src/components/PagoQRModal.jsx
import { X, QrCode } from 'lucide-react';

export default function PagoQRModal({ abierto, onCerrar, total }) {
  if (!abierto) return null;

  // 👇 Reemplaza esta URL por el QR real del negocio cuando lo tengas
  const QR_NEGOCIO = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=JKR-Electronic-Pago';

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-xl w-full max-w-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-jkr-primary-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">Pago por QR</h2>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            El cliente debe escanear este QR con la app de su banco
          </p>
          <div className="bg-white p-3 rounded-lg inline-block border-2 border-jkr-primary-200 dark:border-jkr-primary-700">
            <img
              src={QR_NEGOCIO}
              alt="QR de pago JKR Electronic"
              className="w-64 h-64 object-contain"
            />
          </div>
          <p className="text-2xl font-bold text-jkr-primary-600 mt-4">
            Bs. {total.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            JKR Electronic
          </p>

          <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3 text-xs text-yellow-800 dark:text-yellow-300">
            ⚠️ Verifica que el pago se haya recibido antes de confirmar la venta.
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-jkr-dark-700">
          <button
            onClick={onCerrar}
            className="w-full bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}