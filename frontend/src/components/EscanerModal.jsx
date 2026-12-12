// src/components/EscanerModal.jsx
import { useState } from 'react';
import {
  Camera, X, ScanLine, ShoppingCart, ArrowUpCircle, Pencil, Plus
} from 'lucide-react';

const CODIGOS_SIMULADOS = ['ARD-001', 'SEN-002', 'COM-003', 'ARD-007'];

export default function EscanerModal({
  abierto,
  onCerrar,
  productos = [],
  onAccion,
  modoFormulario = false,
  soloVenta = false, // 👈 NUEVA PROP
}) {
  const [escaneando, setEscaneando] = useState(false);
  const [codigoLeido, setCodigoLeido] = useState(null);
  const [productoEncontrado, setProductoEncontrado] = useState(null);

  if (!abierto) return null;

  const simularEscaneo = () => {
    setEscaneando(true);
    setProductoEncontrado(null);
    setCodigoLeido(null);
    setTimeout(() => {
      const codigo = CODIGOS_SIMULADOS[Math.floor(Math.random() * CODIGOS_SIMULADOS.length)];
      setCodigoLeido(codigo);
      const encontrado = productos.find(
        (p) => p.codigo.toLowerCase() === codigo.toLowerCase()
      );
      setProductoEncontrado(encontrado || null);
      setEscaneando(false);
    }, 1500);
  };

  const reiniciar = () => {
    setCodigoLeido(null);
    setProductoEncontrado(null);
    setEscaneando(false);
  };

  const usarCodigo = () => {
    onAccion('codigo', { codigo: codigoLeido });
    onCerrar();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-jkr-primary-600" />
            <h2 className="font-bold text-jkr-dark-900 dark:text-white">
              {modoFormulario ? 'Escanear código' : 'Escanear producto'}
            </h2>
          </div>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zona de cámara simulada */}
        <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
          {escaneando ? (
            <div className="text-center text-white">
              <ScanLine className="w-16 h-16 mx-auto mb-4 animate-pulse text-jkr-accent-400" />
              <p className="text-sm animate-pulse">Escaneando...</p>
            </div>
          ) : codigoLeido ? (
            <div className="text-center text-white">
              <p className="text-xs text-gray-400 mb-1">Código detectado:</p>
              <p className="text-xl font-mono font-bold">{codigoLeido}</p>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Presiona "Escanear"</p>
            </div>
          )}
        </div>

        {/* Controles */}
        <div className="p-4 space-y-3">
          {!codigoLeido && (
            <button onClick={simularEscaneo} disabled={escaneando}
              className="w-full bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium disabled:opacity-50">
              {escaneando ? 'Escaneando...' : 'Escanear'}
            </button>
          )}

          {/* ===== MODO FORMULARIO ===== */}
          {codigoLeido && modoFormulario && (
            <button onClick={usarCodigo}
              className="w-full bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium">
              Usar este código
            </button>
          )}

          {/* ===== MODO NORMAL (con acciones) ===== */}
          {codigoLeido && !modoFormulario && productoEncontrado && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-3">
              <p className="text-sm font-bold text-green-800 dark:text-green-300">
                ✅ {productoEncontrado.nombre}
              </p>
              <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                Stock: {productoEncontrado.stock} · Ubicación: {productoEncontrado.ubicacion} · Bs. {productoEncontrado.precio.toFixed(2)}
              </p>
              
              {/* Botones según rol */}
              <div className={`grid gap-2 mt-3 ${soloVenta ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {/* Venta (todos) */}
                <button onClick={() => { onAccion('venta', productoEncontrado); onCerrar(); }}
                  className="flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700">
                  <ShoppingCart className="w-4 h-4" /> Agregar a venta
                </button>

                {/* Solo admin */}
                {!soloVenta && (
                  <>
                    <button onClick={() => { onAccion('salida', productoEncontrado); onCerrar(); }}
                      className="flex items-center justify-center gap-1 px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700">
                      <ArrowUpCircle className="w-4 h-4" /> Agregar a salida
                    </button>
                    <button onClick={() => { onAccion('editar', productoEncontrado); onCerrar(); }}
                      className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
                      <Pencil className="w-4 h-4" /> Editar
                    </button>
                    <button onClick={() => { onAccion('aumentar', productoEncontrado); onCerrar(); }}
                      className="flex items-center justify-center gap-1 px-3 py-2 bg-jkr-accent-600 text-white rounded-lg text-xs font-medium hover:bg-jkr-accent-700">
                      <Plus className="w-4 h-4" /> Aumentar stock
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Producto NO encontrado */}
          {codigoLeido && !modoFormulario && !productoEncontrado && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3">
              <p className="text-sm font-bold text-yellow-800 dark:text-yellow-300">
                ⚠️ Producto no encontrado
              </p>
              <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                El código <strong>{codigoLeido}</strong> no está registrado.
              </p>
              
              {!soloVenta ? (
                <button onClick={() => { onAccion('nuevo', { codigo: codigoLeido }); onCerrar(); }}
                  className="mt-3 w-full flex items-center justify-center gap-1 px-3 py-2 bg-yellow-600 text-white rounded-lg text-sm font-medium hover:bg-yellow-700">
                  <Plus className="w-4 h-4" /> Registrar nuevo producto
                </button>
              ) : (
                <p className="text-xs mt-2 text-yellow-700 dark:text-yellow-400 italic">
                  Consulta con el administrador para registrarlo.
                </p>
              )}
            </div>
          )}

          {codigoLeido && (
            <button onClick={reiniciar} className="w-full text-sm text-gray-500 dark:text-gray-400 hover:underline">
              Escanear otro código
            </button>
          )}

          <button onClick={onCerrar}
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}