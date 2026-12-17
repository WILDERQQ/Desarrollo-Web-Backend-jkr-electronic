// src/pages/MiCaja.jsx
import { useState, useEffect } from 'react';
import {
  Wallet, Plus, Lock, Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCaja } from '../hooks/useCaja';
import AperturaCajaModal from '../components/AperturaCajaModal';
import CierreCajaModal from '../components/CierreCajaModal';

export default function MiCaja() {
  const { usuario } = useAuth();
  const { caja, cargando, cargarMiCaja, abrir, cerrar } = useCaja();
  const [modalApertura, setModalApertura] = useState(false);
  const [modalCierre, setModalCierre] = useState(false);
  const [toast, setToast] = useState(null);

  // Cargar caja al montar
  useEffect(() => {
    cargarMiCaja();
  }, [cargarMiCaja]);

  const mostrarToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAbrir = async (datos) => {
    try {
      await abrir({
        saldoInicialEfectivo: Number(datos.saldoInicialEfectivo),
        saldoInicialQr: Number(datos.saldoInicialQr),
        nota: datos.nota,
      });
      setModalApertura(false);
      mostrarToast('Caja abierta correctamente');
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al abrir caja', 'error');
    }
  };

  const handleCerrar = async (datos) => {
    try {
      await cerrar(caja.id, {
        efectivoContado: Number(datos.efectivoContado),
        qrContado: Number(datos.qrContado),
        nota: datos.nota,
      });
      setModalCierre(false);
      mostrarToast('Caja cerrada correctamente');
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al cerrar caja', 'error');
    }
  };

  // Cálculos
  const totales = caja ? {
    efectivoEsperado: Number(caja.saldoInicialEfectivo) + Number(caja.ventasEfectivo),
    qrEsperado: Number(caja.saldoInicialQr) + Number(caja.ventasQr),
    ventasTotales: Number(caja.ventasEfectivo) + Number(caja.ventasQr),
  } : null;

  if (cargando) {
    return <div className="p-12 text-center text-gray-400">Cargando caja...</div>;
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white mb-4 sm:mb-6">
        Mi Caja
      </h1>

      {!caja && (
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

      {caja && totales && (
        <div className="space-y-4">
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
                    Desde {new Date(caja.fechaApertura).toLocaleString('es-ES')}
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
              <div className="bg-blue-200 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-xs text-blue-700 dark:text-blue-300">Saldo inicial</p>
                <p className="text-lg font-bold text-blue-900 dark:text-blue-200">
                  Bs. {Number(caja.saldoInicialEfectivo).toFixed(2)}
                </p>
              </div>
              <div className="bg-green-200 dark:bg-green-900/20 p-3 rounded-lg">
                <p className="text-xs text-green-700 dark:text-green-300">Ventas efectivo</p>
                <p className="text-lg font-bold text-green-900 dark:text-green-200">
                  Bs. {Number(caja.ventasEfectivo).toFixed(2)}
                </p>
              </div>
              <div className="bg-purple-200 dark:bg-purple-900/20 p-3 rounded-lg">
                <p className="text-xs text-purple-700 dark:text-purple-300">Ventas QR</p>
                <p className="text-lg font-bold text-purple-900 dark:text-purple-200">
                  Bs. {Number(caja.ventasQr).toFixed(2)}
                </p>
              </div>
              <div className="bg-jkr-primary-200 dark:bg-jkr-primary-900/20 p-3 rounded-lg">
                <p className="text-xs text-jkr-primary-700 dark:text-jkr-primary-300">Efectivo esperado</p>
                <p className="text-lg font-bold text-jkr-primary-900 dark:text-jkr-primary-200">
                  Bs. {totales.efectivoEsperado.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {caja.notaApertura && (
            <div className="card p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Nota de apertura:</p>
              <p className="text-sm text-jkr-dark-900 dark:text-white">{caja.notaApertura}</p>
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

      {caja && (
        <CierreCajaModal
          key={`cierre-${caja.id}`}
          abierto={modalCierre}
          onCerrar={() => setModalCierre(false)}
          caja={caja}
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