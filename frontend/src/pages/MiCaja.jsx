// src/pages/MiCaja.jsx
import { useState } from 'react';
import {
  Wallet, Plus, Lock, ArrowDownCircle, ArrowUpCircle, Clock,
  ShoppingBag, Banknote, QrCode, Receipt
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCaja } from '../context/CajaContext';
import AperturaCajaModal from '../components/AperturaCajaModal';
import CierreCajaModal from '../components/CierreCajaModal';

export default function MiCaja() {
  const { usuario } = useAuth();
  const { obtenerCajaAbierta, abrirCaja, cerrarCaja, calcularTotales } = useCaja();
  const [modalApertura, setModalApertura] = useState(false);
  const [modalCierre, setModalCierre] = useState(false);
  const [toast, setToast] = useState(null);

  const cajaAbierta = obtenerCajaAbierta(usuario?.id);
  const totales = cajaAbierta ? calcularTotales(cajaAbierta) : null;
  const ventas = cajaAbierta?.ventas || [];

  const mostrarToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAbrir = (datos) => {
    try {
      abrirCaja({
        vendedorId: usuario.id,
        vendedorNombre: usuario.nombre,
        saldoInicialEfectivo: datos.saldoInicialEfectivo,
        saldoInicialQr: datos.saldoInicialQr,
        nota: datos.nota,
      });
      setModalApertura(false);
      mostrarToast('Caja abierta correctamente');
    } catch (err) {
      mostrarToast(err.message, 'error');
    }
  };

  const handleCerrar = (datos) => {
    cerrarCaja(cajaAbierta.id, datos);
    setModalCierre(false);
    mostrarToast('Caja cerrada correctamente');
  };

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white mb-4 sm:mb-6">
        Mi Caja
      </h1>

      {/* Sin caja abierta */}
      {!cajaAbierta && (
        <div className="card p-6 sm:p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-jkr-dark-700 rounded-full mb-4">
            <Lock className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-jkr-dark-900 dark:text-white mb-2">
            No tienes caja abierta
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Debes abrir tu caja para poder comenzar a registrar ventas en tu turno.
          </p>
          <button
            onClick={() => setModalApertura(true)}
            className="inline-flex items-center gap-2 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            <Plus className="w-5 h-5" /> Abrir Caja
          </button>
        </div>
      )}

      {/* Caja abierta */}
      {cajaAbierta && totales && (
        <div className="space-y-4">
          {/* Estado y tarjetas */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-jkr-accent-100 dark:bg-jkr-accent-900/30 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-jkr-accent-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">Caja Abierta</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Desde {new Date(cajaAbierta.fecha_apertura).toLocaleString('es-ES')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalCierre(true)}
                className="bg-jkr-danger hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
              >
                <Lock className="w-4 h-4" /> Cerrar Caja
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-xs text-blue-700 dark:text-blue-300">Saldo inicial</p>
                <p className="text-lg font-bold text-blue-900 dark:text-blue-200">
                  Bs. {cajaAbierta.saldo_inicial_efectivo.toFixed(2)}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                <p className="text-xs text-green-700 dark:text-green-300">Ventas efectivo</p>
                <p className="text-lg font-bold text-green-900 dark:text-green-200">
                  Bs. {cajaAbierta.ventas_efectivo.toFixed(2)}
                </p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                <p className="text-xs text-purple-700 dark:text-purple-300">Ventas QR</p>
                <p className="text-lg font-bold text-purple-900 dark:text-purple-200">
                  Bs. {cajaAbierta.ventas_qr.toFixed(2)}
                </p>
              </div>
              <div className="bg-jkr-primary-50 dark:bg-jkr-primary-900/20 p-3 rounded-lg">
                <p className="text-xs text-jkr-primary-700 dark:text-jkr-primary-300">Efectivo esperado</p>
                <p className="text-lg font-bold text-jkr-primary-900 dark:text-jkr-primary-200">
                  Bs. {totales.efectivoEsperado.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* 👇 NUEVA SECCIÓN: VENTAS DEL TURNO */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700 flex justify-between items-center">
              <h3 className="font-bold text-jkr-dark-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" /> Ventas del turno ({ventas.length})
              </h3>
              <span className="text-sm font-bold text-jkr-accent-600">
                Total: Bs. {totales.ventasTotales.toFixed(2)}
              </span>
            </div>

            {ventas.length === 0 ? (
              <p className="text-center py-8 text-gray-400 text-sm">
                Aún no has realizado ventas en este turno
              </p>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-jkr-dark-700">
                {ventas.map((v) => (
                  <div key={v.id} className="p-4">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {v.metodoPago === 'EFECTIVO' ? (
                          <Banknote className="w-4 h-4 text-jkr-accent-600" />
                        ) : (
                          <QrCode className="w-4 h-4 text-jkr-primary-600" />
                        )}
                        <span className="text-xs font-mono text-gray-500 dark:text-gray-400">{v.id}</span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        v.metodoPago === 'EFECTIVO'
                          ? 'bg-jkr-accent-100 text-jkr-accent-700 dark:bg-jkr-accent-900/30 dark:text-jkr-accent-300'
                          : 'bg-jkr-primary-100 text-jkr-primary-700 dark:bg-jkr-primary-900/30 dark:text-jkr-primary-300'
                      }`}>
                        {v.metodoPago}
                      </span>
                    </div>

                    {/* Items vendidos */}
                    <div className="space-y-1 mb-2">
                      {v.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                          <span>{item.cantidad}× {item.nombre}</span>
                          <span>Bs. {item.subtotal.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-jkr-dark-700/50">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(v.fecha).toLocaleTimeString('es-ES')}
                      </span>
                      <span className="font-bold text-jkr-accent-600">
                        Bs. {v.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Movimientos de caja (ingresos/retiros admin) */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700">
              <h3 className="font-bold text-jkr-dark-900 dark:text-white">
                Movimientos de caja ({cajaAbierta.movimientos.length})
              </h3>
            </div>
            {cajaAbierta.movimientos.length === 0 ? (
              <p className="text-center py-8 text-gray-400 text-sm">Sin movimientos registrados</p>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-jkr-dark-700">
                {cajaAbierta.movimientos.map((m) => (
                  <div key={m.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {m.tipo === 'INGRESO' ? (
                        <ArrowDownCircle className="w-5 h-5 text-jkr-accent-600 flex-shrink-0" />
                      ) : (
                        <ArrowUpCircle className="w-5 h-5 text-jkr-danger flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">
                          {m.motivo}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {m.admin} · {new Date(m.fecha).toLocaleString('es-ES')}
                        </p>
                      </div>
                    </div>
                    <p className={`font-bold text-sm flex-shrink-0 ${
                      m.tipo === 'INGRESO' ? 'text-jkr-accent-600' : 'text-jkr-danger'
                    }`}>
                      {m.tipo === 'INGRESO' ? '+' : '-'} Bs. {m.monto.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cajaAbierta.nota_apertura && (
            <div className="card p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Nota de apertura:</p>
              <p className="text-sm text-jkr-dark-900 dark:text-white">{cajaAbierta.nota_apertura}</p>
            </div>
          )}
        </div>
      )}

      <AperturaCajaModal
        abierto={modalApertura}
        onCerrar={() => setModalApertura(false)}
        onConfirmar={handleAbrir}
        vendedorNombre={usuario?.nombre}
      />

      {cajaAbierta && (
        <CierreCajaModal
          key={`cierre-${cajaAbierta.id}`}
          abierto={modalCierre}
          onCerrar={() => setModalCierre(false)}
          caja={cajaAbierta}
          onConfirmar={handleCerrar}
        />
      )}

      {toast && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white ${
          toast.tipo === 'error' ? 'bg-red-600' : 'bg-jkr-accent-600'
        }`}>
          {toast.mensaje}
        </div>
      )}
    </div>
  );
}