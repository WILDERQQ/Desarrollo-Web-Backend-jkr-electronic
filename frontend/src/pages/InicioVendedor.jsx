// src/pages/InicioVendedor.jsx
import { Link } from 'react-router-dom';
import {
  Wallet, ShoppingBag, AlertTriangle, Clock, Lock, Plus,
  Banknote, QrCode, ArrowRight, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCaja } from '../context/CajaContext';
import { productosMock } from '../data/productos';

export default function InicioVendedor() {
  const { usuario } = useAuth();
  const { obtenerCajaAbierta, calcularTotales } = useCaja();

  const cajaAbierta = obtenerCajaAbierta(usuario?.id);
  const totales = cajaAbierta ? calcularTotales(cajaAbierta) : null;
  const ventas = cajaAbierta?.ventas || [];

  // Productos con stock bajo
  const stockBajo = productosMock.filter((p) => p.stock < p.stockMinimo);

  return (
    <div>
      {/* Saludo */}
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">
          ¡Hola, {usuario?.nombre}!
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {new Date().toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })}
        </p>
      </div>

      {/* Estado de caja */}
      {!cajaAbierta ? (
        <div className="card p-6 sm:p-8 text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full mb-4">
            <Lock className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h2 className="text-xl font-bold text-jkr-dark-900 dark:text-white mb-2">
            Tu caja está cerrada
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Para poder vender, primero debes abrir tu caja y declarar el monto inicial.
          </p>
          <Link
            to="/dashboard/mi-caja"
            className="inline-flex items-center gap-2 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            <Plus className="w-5 h-5" /> Ir a abrir mi caja
          </Link>
        </div>
      ) : (
        <>
          {/* Resumen de caja */}
          <div className="card p-5 mb-6">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-jkr-accent-100 dark:bg-jkr-accent-900/30 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-jkr-accent-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">Caja abierta</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Desde {new Date(cajaAbierta.fecha_apertura).toLocaleTimeString('es-ES')}
                  </p>
                </div>
              </div>
              <Link
                to="/dashboard/mi-caja"
                className="text-sm text-jkr-primary-600 hover:underline flex items-center gap-1"
              >
                Ver detalle <ArrowRight className="w-4 h-4" />
              </Link>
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

          {/* Resumen de ventas del turno */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="card p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-jkr-accent-100 dark:bg-jkr-accent-900/30 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-jkr-accent-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ventas hoy</p>
                  <p className="text-2xl font-bold text-jkr-dark-900 dark:text-white">{ventas.length}</p>
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Total: <strong>Bs. {totales.ventasTotales.toFixed(2)}</strong>
              </p>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <Banknote className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Efectivo</p>
                  <p className="text-2xl font-bold text-jkr-dark-900 dark:text-white">
                    Bs. {cajaAbierta.ventas_efectivo.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">QR</p>
                  <p className="text-2xl font-bold text-jkr-dark-900 dark:text-white">
                    Bs. {cajaAbierta.ventas_qr.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Últimas ventas del turno */}
          {ventas.length > 0 && (
            <div className="card overflow-hidden mb-6">
              <div className="p-4 border-b border-gray-200 dark:border-jkr-dark-700 flex justify-between items-center">
                <h2 className="font-bold text-jkr-dark-900 dark:text-white">Últimas ventas del turno</h2>
                <Link to="/dashboard/mi-caja" className="text-sm text-jkr-primary-600 hover:underline">
                  Ver todas
                </Link>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-jkr-dark-700">
                {ventas.slice(-3).reverse().map((v) => (
                  <div key={v.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {v.metodoPago === 'EFECTIVO' ? (
                        <Banknote className="w-5 h-5 text-jkr-accent-600 flex-shrink-0" />
                      ) : (
                        <QrCode className="w-5 h-5 text-jkr-primary-600 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">
                          {v.items.map((i) => `${i.cantidad}× ${i.nombre}`).join(', ')}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(v.fecha).toLocaleTimeString('es-ES')} · {v.metodoPago}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-jkr-accent-600 flex-shrink-0">
                      Bs. {v.total.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recordatorio cerrar caja */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                Recuerda cerrar tu caja al final del turno
              </p>
              <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                Al cerrar, deberás declarar el efectivo contado y verificar que todo cuadre.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Alertas de stock bajo (solo lectura) */}
      {stockBajo.length > 0 && (
        <div className="card p-5 mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-jkr-dark-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-jkr-danger" />
              Productos con stock bajo ({stockBajo.length})
            </h2>
            <Link to="/dashboard/productos"
              className="text-sm text-jkr-primary-600 hover:underline flex items-center gap-1">
              Ver productos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            Estos productos necesitan reabastecimiento. Consulta con el administrador.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stockBajo.slice(0, 6).map((p) => (
              <div key={p.id} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm font-medium text-jkr-dark-900 dark:text-white truncate">{p.nombre}</p>
                <div className="flex justify-between text-xs mt-1">
                  <span className="text-red-700 dark:text-red-300 font-bold">Stock: {p.stock}</span>
                  <span className="text-gray-500 dark:text-gray-400">Mín: {p.stockMinimo}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}