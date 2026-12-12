// src/pages/Cajas.jsx
import { useState } from 'react';
import { Wallet, Eye, ArrowDownCircle, ArrowUpCircle, X } from 'lucide-react';
import { useCaja } from '../context/CajaContext';
import { useAuth } from '../context/AuthContext';

export default function Cajas() {
  const { cajas, calcularTotales, registrarMovimientoCaja } = useCaja();
  const { usuario } = useAuth();
  const [cajaSeleccionada, setCajaSeleccionada] = useState(null);
  const [modalMovimiento, setModalMovimiento] = useState(null); // { caja, tipo }
  const [monto, setMonto] = useState('');
  const [motivo, setMotivo] = useState('Refuerzo de cambio');
  const [nota, setNota] = useState('');
  const [toast, setToast] = useState(null);

  const abiertas = cajas.filter((c) => c.estado === 'ABIERTA');
  const cerradas = cajas.filter((c) => c.estado === 'CERRADA');

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    setTimeout(() => setToast(null), 3000);
  };

  const handleMovimiento = (e) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0) return;
    registrarMovimientoCaja(modalMovimiento.caja.id, {
      tipo: modalMovimiento.tipo,
      monto: Number(monto),
      motivo,
      nota,
      adminNombre: usuario?.nombre || 'Admin',
    });
    setModalMovimiento(null);
    setMonto('');
    setNota('');
    mostrarToast(`${modalMovimiento.tipo === 'INGRESO' ? 'Ingreso' : 'Retiro'} registrado`);
  };

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white mb-4 sm:mb-6">
        Gestión de Cajas
      </h1>

      {/* Cajas abiertas */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white mb-3">
          Cajas Abiertas ({abiertas.length})
        </h2>
        {abiertas.length === 0 ? (
          <div className="card p-6 text-center text-gray-400">
            <Wallet className="w-12 h-12 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No hay cajas abiertas actualmente</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {abiertas.map((c) => {
              const t = calcularTotales(c);
              return (
                <div key={c.id} className="card p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-jkr-dark-900 dark:text-white">{c.vendedor_nombre}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Abierta: {new Date(c.fecha_apertura).toLocaleString('es-ES')}
                      </p>
                    </div>
                    <span className="badge-success">ABIERTA</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div className="bg-gray-50 dark:bg-jkr-dark-900/50 p-2 rounded">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Efectivo esperado</p>
                      <p className="font-bold text-jkr-dark-900 dark:text-white">
                        Bs. {t.efectivoEsperado.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-jkr-dark-900/50 p-2 rounded">
                      <p className="text-xs text-gray-500 dark:text-gray-400">QR esperado</p>
                      <p className="font-bold text-jkr-dark-900 dark:text-white">
                        Bs. {t.qrEsperado.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setModalMovimiento({ caja: c, tipo: 'INGRESO' })}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white rounded-lg text-sm font-medium"
                    >
                      <ArrowDownCircle className="w-4 h-4" /> Ingresar
                    </button>
                    <button
                      onClick={() => setModalMovimiento({ caja: c, tipo: 'RETIRO' })}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-jkr-danger hover:bg-red-600 text-white rounded-lg text-sm font-medium"
                    >
                      <ArrowUpCircle className="w-4 h-4" /> Retirar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Historial de cajas cerradas */}
      <div>
        <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white mb-3">
          Historial ({cerradas.length})
        </h2>
        {cerradas.length === 0 ? (
          <div className="card p-6 text-center text-gray-400">
            <p className="text-sm">No hay cajas cerradas</p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-gray-200 dark:divide-jkr-dark-700">
              {cerradas.map((c) => {
                const hayDif = c.diferencia_efectivo !== 0 || c.diferencia_qr !== 0;
                return (
                  <div key={c.id} className="p-4">
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-jkr-dark-900 dark:text-white">{c.vendedor_nombre}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(c.fecha_apertura).toLocaleString('es-ES')} → {new Date(c.fecha_cierre).toLocaleString('es-ES')}
                        </p>
                      </div>
                      <button
                        onClick={() => setCajaSeleccionada(c)}
                        className="p-2 text-jkr-primary-600 hover:bg-jkr-primary-50 dark:hover:bg-jkr-primary-900/20 rounded-lg"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Ventas</p>
                        <p className="font-bold">Bs. {(c.ventas_efectivo + c.ventas_qr).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Dif. efectivo</p>
                        <p className={`font-bold ${
                          c.diferencia_efectivo === 0 ? 'text-jkr-accent-600' : 'text-jkr-danger'
                        }`}>
                          Bs. {c.diferencia_efectivo.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Dif. QR</p>
                        <p className={`font-bold ${
                          c.diferencia_qr === 0 ? 'text-jkr-accent-600' : 'text-jkr-danger'
                        }`}>
                          Bs. {c.diferencia_qr.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    {hayDif && (
                      <p className="text-xs text-jkr-danger mt-2 font-medium">
                        ⚠️ Esta caja tiene diferencias en el arqueo
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modal: registrar movimiento */}
      {modalMovimiento && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <h2 className="font-bold text-jkr-dark-900 dark:text-white">
                {modalMovimiento.tipo === 'INGRESO' ? 'Ingresar efectivo' : 'Retirar efectivo'} — {modalMovimiento.caja.vendedor_nombre}
              </h2>
              <button onClick={() => setModalMovimiento(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleMovimiento} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Monto (Bs.) <span className="text-red-500">*</span>
                </label>
                <input type="number" min="0.01" step="0.01" value={monto}
                  onChange={(e) => setMonto(e.target.value)} required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Motivo <span className="text-red-500">*</span>
                </label>
                <select value={motivo} onChange={(e) => setMotivo(e.target.value)} className="input-field">
                  {modalMovimiento.tipo === 'INGRESO' ? (
                    <>
                      <option value="Refuerzo de cambio">Refuerzo de cambio</option>
                      <option value="Devolución de caja fuerte">Devolución de caja fuerte</option>
                      <option value="Otro">Otro</option>
                    </>
                  ) : (
                    <>
                      <option value="Traslado a caja fuerte">Traslado a caja fuerte</option>
                      <option value="Pago a proveedor">Pago a proveedor</option>
                      <option value="Otro">Otro</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                  Nota (opcional)
                </label>
                <textarea value={nota} onChange={(e) => setNota(e.target.value)}
                  rows={2} className="input-field resize-none" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setModalMovimiento(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium">
                  Cancelar
                </button>
                <button type="submit"
                  className={`flex-1 text-white px-4 py-2.5 rounded-lg font-medium ${
                    modalMovimiento.tipo === 'INGRESO' ? 'bg-jkr-accent-600 hover:bg-jkr-accent-700' : 'bg-jkr-danger hover:bg-red-600'
                  }`}>
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: detalle de caja cerrada */}
      {cajaSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-jkr-dark-800 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <h2 className="font-bold text-jkr-dark-900 dark:text-white">Detalle de caja</h2>
              <button onClick={() => setCajaSeleccionada(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <p><strong>Vendedor:</strong> {cajaSeleccionada.vendedor_nombre}</p>
              <p><strong>Apertura:</strong> {new Date(cajaSeleccionada.fecha_apertura).toLocaleString('es-ES')}</p>
              <p><strong>Cierre:</strong> {new Date(cajaSeleccionada.fecha_cierre).toLocaleString('es-ES')}</p>
              <hr className="border-gray-200 dark:border-jkr-dark-700" />
              <p><strong>Saldo inicial efectivo:</strong> Bs. {cajaSeleccionada.saldo_inicial_efectivo.toFixed(2)}</p>
              <p><strong>Ventas efectivo:</strong> Bs. {cajaSeleccionada.ventas_efectivo.toFixed(2)}</p>
              <p><strong>Efectivo contado:</strong> Bs. {cajaSeleccionada.efectivo_contado.toFixed(2)}</p>
              <p className={cajaSeleccionada.diferencia_efectivo !== 0 ? 'text-jkr-danger font-bold' : 'text-jkr-accent-600'}>
                <strong>Diferencia efectivo:</strong> Bs. {cajaSeleccionada.diferencia_efectivo.toFixed(2)}
              </p>
              <hr className="border-gray-200 dark:border-jkr-dark-700" />
              <p><strong>Ventas QR:</strong> Bs. {cajaSeleccionada.ventas_qr.toFixed(2)}</p>
              <p><strong>QR contado:</strong> Bs. {cajaSeleccionada.qr_contado.toFixed(2)}</p>
              <p className={cajaSeleccionada.diferencia_qr !== 0 ? 'text-jkr-danger font-bold' : 'text-jkr-accent-600'}>
                <strong>Diferencia QR:</strong> Bs. {cajaSeleccionada.diferencia_qr.toFixed(2)}
              </p>
              {cajaSeleccionada.nota_cierre && (
                <>
                  <hr className="border-gray-200 dark:border-jkr-dark-700" />
                  <p><strong>Nota cierre:</strong> {cajaSeleccionada.nota_cierre}</p>
                </>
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