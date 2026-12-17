// src/pages/Cajas.jsx
import { useState, useEffect, useCallback } from 'react';
import { Wallet, Eye, ArrowDownCircle, ArrowUpCircle, X } from 'lucide-react';
import { cajasService } from '../api/cajasService';
import api from '../api/cliente';

export default function Cajas() {
  const [cajas, setCajas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cajaSeleccionada, setCajaSeleccionada] = useState(null);
  const [modalMovimiento, setModalMovimiento] = useState(null);
  const [monto, setMonto] = useState('');
  const [motivo, setMotivo] = useState('Refuerzo de cambio');
  const [nota, setNota] = useState('');
  const [toast, setToast] = useState(null);

  const cargarCajas = useCallback(async () => {
    try {
      setCargando(true);
      const data = await cajasService.listar();
      setCajas(data);
    } catch {
      // silencioso
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarCajas();
  }, [cargarCajas]);

  const abiertas = cajas.filter((c) => c.estado === 'ABIERTA');
  const cerradas = cajas.filter((c) => c.estado === 'CERRADA');

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    setTimeout(() => setToast(null), 3000);
  };

  // Cálculos
  const calcularTotales = (c) => {
    const efectivoEsperado = Number(c.saldoInicialEfectivo) + Number(c.ventasEfectivo);
    const qrEsperado = Number(c.saldoInicialQr) + Number(c.ventasQr);
    return { efectivoEsperado, qrEsperado };
  };

  const handleMovimiento = async (e) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0) return;
    try {
      await api.post(`/cajas/${modalMovimiento.caja.id}/movimiento`, {
        tipo: modalMovimiento.tipo,
        monto: Number(monto),
        motivo,
        nota,
      });
      await cargarCajas();
      setModalMovimiento(null);
      setMonto('');
      setNota('');
      mostrarToast(`${modalMovimiento.tipo === 'INGRESO' ? 'Ingreso' : 'Retiro'} registrado`);
    } catch {
      mostrarToast('Error al registrar movimiento');
    }
  };

  if (cargando) {
    return <div className="p-12 text-center text-gray-400">Cargando cajas...</div>;
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white mb-4 sm:mb-6">
        Gestión de Cajas
      </h1>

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
                      <h3 className="font-bold text-jkr-dark-900 dark:text-white">{c.vendedorNombre}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Abierta: {new Date(c.fechaApertura).toLocaleString('es-ES')}
                      </p>
                    </div>
                    <span className="badge-success">ABIERTA</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div className="bg-gray-200 dark:bg-jkr-dark-900/50 p-2 rounded">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Efectivo esperado</p>
                      <p className="font-bold">Bs. {t.efectivoEsperado.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-200 dark:bg-jkr-dark-900/50 p-2 rounded">
                      <p className="text-xs text-gray-500 dark:text-gray-400">QR esperado</p>
                      <p className="font-bold">Bs. {t.qrEsperado.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setModalMovimiento({ caja: c, tipo: 'INGRESO' })}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white rounded-lg text-sm font-medium">
                      <ArrowDownCircle className="w-4 h-4" /> Ingresar
                    </button>
                    <button onClick={() => setModalMovimiento({ caja: c, tipo: 'RETIRO' })}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-jkr-danger hover:bg-red-600 text-white rounded-lg text-sm font-medium">
                      <ArrowUpCircle className="w-4 h-4" /> Retirar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white mb-3">
          Historial ({cerradas.length})
        </h2>
        {cerradas.length === 0 ? (
          <div className="card p-6 text-center text-gray-400">
            <p className="text-sm">No hay cajas cerradas</p>
          </div>
        ) : (
          <div className="card overflow-hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
            {cerradas.map((c) => (
              <div key={c.id} className="p-4">
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-jkr-dark-900 dark:text-white">{c.vendedorNombre}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(c.fechaApertura).toLocaleString('es-ES')} → {new Date(c.fechaCierre).toLocaleString('es-ES')}
                    </p>
                  </div>
                  <button onClick={() => setCajaSeleccionada(c)}
                    className="p-2 text-jkr-primary-600 hover:bg-jkr-primary-50 dark:hover:bg-jkr-primary-900/20 rounded-lg">
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Ventas</p>
                    <p className="font-bold">Bs. {(Number(c.ventasEfectivo) + Number(c.ventasQr)).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Dif. efectivo</p>
                    <p className={`font-bold ${Number(c.diferenciaEfectivo) === 0 ? 'text-jkr-accent-600' : 'text-jkr-danger'}`}>
                      Bs. {Number(c.diferenciaEfectivo || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Dif. QR</p>
                    <p className={`font-bold ${Number(c.diferenciaQr) === 0 ? 'text-jkr-accent-600' : 'text-jkr-danger'}`}>
                      Bs. {Number(c.diferenciaQr || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de movimiento */}
      {modalMovimiento && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-md">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <h2 className="font-bold text-jkr-dark-900 dark:text-white">
                {modalMovimiento.tipo === 'INGRESO' ? 'Ingresar efectivo' : 'Retirar efectivo'} — {modalMovimiento.caja.vendedorNombre}
              </h2>
              <button onClick={() => setModalMovimiento(null)} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleMovimiento} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">Monto (Bs.) *</label>
                <input type="number" min="0.01" step="0.01" value={monto}
                  onChange={(e) => setMonto(e.target.value)} required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">Motivo *</label>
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
                <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">Nota (opcional)</label>
                <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={2} className="input-field resize-none" />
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

      {/* Modal detalle de caja cerrada */}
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
              <p><strong>Vendedor:</strong> {cajaSeleccionada.vendedorNombre}</p>
              <p><strong>Apertura:</strong> {new Date(cajaSeleccionada.fechaApertura).toLocaleString('es-ES')}</p>
              <p><strong>Cierre:</strong> {new Date(cajaSeleccionada.fechaCierre).toLocaleString('es-ES')}</p>
              <hr className="border-gray-200 dark:border-jkr-dark-700" />
              <p><strong>Saldo inicial efectivo:</strong> Bs. {Number(cajaSeleccionada.saldoInicialEfectivo).toFixed(2)}</p>
              <p><strong>Ventas efectivo:</strong> Bs. {Number(cajaSeleccionada.ventasEfectivo).toFixed(2)}</p>
              <p><strong>Efectivo contado:</strong> Bs. {Number(cajaSeleccionada.efectivoContado || 0).toFixed(2)}</p>
              <p className={Number(cajaSeleccionada.diferenciaEfectivo) !== 0 ? 'text-jkr-danger font-bold' : 'text-jkr-accent-600'}>
                <strong>Diferencia efectivo:</strong> Bs. {Number(cajaSeleccionada.diferenciaEfectivo || 0).toFixed(2)}
              </p>
              <hr className="border-gray-200 dark:border-jkr-dark-700" />
              <p><strong>Ventas QR:</strong> Bs. {Number(cajaSeleccionada.ventasQr).toFixed(2)}</p>
              <p><strong>QR contado:</strong> Bs. {Number(cajaSeleccionada.qrContado || 0).toFixed(2)}</p>
              <p className={Number(cajaSeleccionada.diferenciaQr) !== 0 ? 'text-jkr-danger font-bold' : 'text-jkr-accent-600'}>
                <strong>Diferencia QR:</strong> Bs. {Number(cajaSeleccionada.diferenciaQr || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg bg-jkr-accent-600 text-white">
          {toast}
        </div>
      )}
    </div>
  );
}