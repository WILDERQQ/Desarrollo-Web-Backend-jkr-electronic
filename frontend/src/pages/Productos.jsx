// src/pages/Productos.jsx
import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Pencil, Trash2, Search, ShoppingCart, Camera,
  MapPin, AlertTriangle, CheckCircle2, ArrowUpCircle, PackagePlus
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSalidas } from '../context/SalidasContext';
import { useAuth } from '../context/AuthContext';
import { useCaja } from '../hooks/useCaja';
import { productosService } from '../api/productosService';
import { movimientosService } from '../api/movimientosService';
import VentaPanel from '../components/VentaPanel';
import SalidaPanel from '../components/SalidaPanel';
import StockModal from '../components/StockModal';
import EscanerModal from '../components/EscanerModal';
import ProductoFormModal from '../components/ProductoFormModal';
import ImagenProducto from '../components/ImagenProducto';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [modalForm, setModalForm] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [modalStock, setModalStock] = useState(null);
  const [mostrarEscanner, setMostrarEscanner] = useState(false);
  const [ventaAbierta, setVentaAbierta] = useState(false);
  const [salidaAbierta, setSalidaAbierta] = useState(false);
  const [toast, setToast] = useState(null);

  // Rol del usuario
  const { esAdmin } = useAuth();

  const { caja, cargarMiCaja } = useCaja();
  const cajaAbierta = caja;

  // Carrito de ventas (todos)
  const {
    agregar, totalItems, vaciar, items,
    estaEnCarrito, cantidadEnCarrito
  } = useCart();

  // Carrito de salidas (solo admin lo verá)
  const {
    agregar: agregarSalida,
    totalItems: totalSalidas,
    vaciar: vaciarSalidas,
    estaEnSalida,
    cantidadEnSalida,
  } = useSalidas();

  // mostrarToast PRIMERO (para que esté disponible)
  const mostrarToast = useCallback((mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // cargarProductos con useCallback
  const cargarProductos = useCallback(async () => {
    try {
      setCargando(true);
      const data = await productosService.listar();
      setProductos(data);
    } catch {
      mostrarToast('Error al cargar productos', 'error');
    } finally {
      setCargando(false);
    }
  }, [mostrarToast]);

  // useEffect limpio
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarProductos();
    cargarMiCaja();
  }, [cargarProductos, cargarMiCaja]);

  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoria.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.codigo.toLowerCase().includes(busqueda.toLowerCase())
  );

  // --- Acciones CRUD (solo admin las usa) ---
  const abrirNuevo = () => { setProductoEditar(null); setModalForm(true); };
  const abrirEditar = (producto) => { setProductoEditar(producto); setModalForm(true); };
  const abrirStock = (producto, tipo = 'ENTRADA') => { setModalStock({ producto, tipo }); };

  // Eliminar vía API
  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este producto? (eliminación lógica)')) return;
    try {
      await productosService.eliminar(id);
      await cargarProductos();
      mostrarToast('Producto eliminado');
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al eliminar', 'error');
    }
  };

  // Guardar vía API
  const guardarProducto = async (datos, esEdicion) => {
    try {
      if (esEdicion && productoEditar) {
        await productosService.actualizar(productoEditar.id, datos);
        mostrarToast('Producto actualizado');
      } else {
        await productosService.crear(datos);
        mostrarToast('Producto registrado');
      }
      await cargarProductos();
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al guardar', 'error');
      throw err;
    }
  };

  // --- Carritos ---
  const agregarAlCarrito = (producto) => {
    if (producto.stock <= 0) {
      mostrarToast('Sin stock disponible', 'error');
      return;
    }
    agregar(producto, 1);
    mostrarToast(`${producto.nombre} agregado a la venta`);
  };

  const agregarASalida = (producto) => {
    if (producto.stock <= 0) {
      mostrarToast('Sin stock disponible', 'error');
      return;
    }
    agregarSalida(producto, 1);
    mostrarToast(`${producto.nombre} agregado a salidas`);
  };

  // --- Confirmaciones ---
  const confirmarStock = async ({ producto, cantidad, motivo, ubicacion, tipo }) => {
    try {
      if (tipo === 'ENTRADA') {
        await productosService.aumentarStock(producto.id, cantidad);
      } else {
        await movimientosService.registrarEntrada({
          tipo: 'SALIDA',
          productoId: producto.id,
          cantidad,
          precio: Number(producto.precio),
          motivo,
          ubicacion,
        });
      }
      await cargarProductos();
      setModalStock(null);
      mostrarToast(`${tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} registrada: ${cantidad} x ${producto.nombre} (${motivo})`);
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al registrar', 'error');
    }
  };

  const confirmarVenta = async (datosVenta) => {
    try {
      await movimientosService.registrarVenta({
        items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })),
        metodoPago: datosVenta.metodoPago,
        efectivoRecibido: datosVenta.efectivoRecibido,
      });
      await cargarProductos();
      vaciar();
      setVentaAbierta(false);
      mostrarToast(
        `¡Venta confirmada! ${
          datosVenta.metodoPago === 'EFECTIVO'
            ? `Cambio: Bs. ${datosVenta.cambio.toFixed(2)}`
            : 'Pago por QR'
        }`
      );
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error en la venta', 'error');
    }
  };

  const confirmarSalidas = async (itemsSalida, datosGlobales) => {
    try {
      for (const item of itemsSalida) {
        await movimientosService.registrarEntrada({
          tipo: 'SALIDA',
          productoId: item.id,
          cantidad: item.cantidad,
          precio: Number(item.precio),
          motivo: datosGlobales.motivo,
          ubicacion: datosGlobales.ubicacion,
        });
      }
      await cargarProductos();
      vaciarSalidas();
      setSalidaAbierta(false);
      mostrarToast('Salidas registradas correctamente');
    } catch (err) {
      mostrarToast(err.response?.data?.message || 'Error al registrar salidas', 'error');
    }
  };

  // --- Acciones desde el escáner ---
  const accionEscaner = (accion, producto) => {
    switch (accion) {
      case 'venta':
        agregarAlCarrito(producto);
        break;
      case 'salida':
        if (esAdmin) agregarASalida(producto);
        break;
      case 'editar':
        if (esAdmin) abrirEditar(producto);
        break;
      case 'aumentar':
        if (esAdmin) abrirStock(producto, 'ENTRADA');
        break;
      case 'nuevo':
        if (esAdmin) { setProductoEditar(null); setModalForm(true); }
        break;
      default:
        break;
    }
  };

  return (
    <div>
      {/* ============ HEADER ============ */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-jkr-dark-900 dark:text-white">Productos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {cargando ? 'Cargando...' : `${productos.length} productos registrados`}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setMostrarEscanner(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white rounded-lg font-medium"
          >
            <Camera className="w-5 h-5" /> Escanear
          </button>
          {esAdmin && (
            <button
              onClick={abrirNuevo}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg font-medium"
            >
              <Plus className="w-5 h-5" /> Nuevo
            </button>
          )}
        </div>
      </div>

      {/* ============ TABLA / CARDS ============ */}
      <div className="card overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-jkr-dark-700">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              placeholder="Buscar por nombre, código o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="input-field pl-9"
            />
          </div>
        </div>

        {cargando ? (
          <div className="p-12 text-center text-gray-400">Cargando productos...</div>
        ) : (
          <>
            {/* ===== VISTA MÓVIL ===== */}
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-jkr-dark-700">
              {filtrados.map((p) => {
                const bajoStock = p.stock < p.stockMinimo;
                const enCarrito = estaEnCarrito(p.id);
                const cantidadVenta = cantidadEnCarrito(p.id);
                const enSalida = estaEnSalida(p.id);
                const cantidadSalida = cantidadEnSalida(p.id);
                const colorFila = enCarrito
                  ? 'bg-green-50 dark:bg-green-900/20'
                  : enSalida && esAdmin
                    ? 'bg-orange-50 dark:bg-orange-900/20'
                    : '';

                return (
                  <div key={p.id} className={`p-4 transition-colors ${colorFila}`}>
                    <div className="flex gap-3 items-start mb-2">
                      <ImagenProducto src={p.imagen} alt={p.nombre} size="lg" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-jkr-dark-900 dark:text-white truncate">{p.nombre}</p>
                        <p className="text-xs text-gray-500 font-mono">{p.codigo}</p>
                        <div className="flex gap-2 mt-1.5 flex-wrap">
                          <span className="badge-info">{p.categoria}</span>
                          <span className="inline-flex items-center gap-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded text-xs">
                            <MapPin className="w-3 h-3" /> {p.ubicacion}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Stock</p>
                        <p className={`font-bold text-base ${bajoStock ? 'text-jkr-danger' : 'text-jkr-accent-600'}`}>{p.stock}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Mínimo</p>
                        <p className="font-medium text-gray-700 dark:text-gray-300">{p.stockMinimo}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Precio</p>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Bs. {Number(p.precio).toFixed(2)}</p>
                      </div>
                    </div>

                    {bajoStock && (
                      <div className="mt-2 text-xs bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 px-2 py-1 rounded flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Stock bajo: quedan {p.stock}
                      </div>
                    )}

                    <div className={`grid gap-1.5 mt-3 ${esAdmin ? 'grid-cols-5' : 'grid-cols-1'}`}>
                      {esAdmin && (
                        <button onClick={() => abrirEditar(p)}
                          className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 rounded-lg flex justify-center"
                          title="Editar">
                          <Pencil className="w-5 h-5" />
                        </button>
                      )}
                      {esAdmin && (
                        <button onClick={() => eliminar(p.id)}
                          className="p-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-lg flex justify-center"
                          title="Eliminar">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => agregarAlCarrito(p)}
                        disabled={p.stock <= 0}
                        className={`relative p-2.5 rounded-lg flex justify-center disabled:opacity-40 transition ${
                          enCarrito
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/40'
                        }`}
                        title={enCarrito ? `En venta: ${cantidadVenta}` : 'Agregar a venta'}
                      >
                        <ShoppingCart className="w-5 h-5" />
                        {enCarrito && (
                          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                            {cantidadVenta}
                          </span>
                        )}
                      </button>
                      {esAdmin && (
                        <button
                          onClick={() => agregarASalida(p)}
                          disabled={p.stock <= 0}
                          className={`relative p-2.5 rounded-lg flex justify-center disabled:opacity-40 transition ${
                            enSalida
                              ? 'bg-orange-600 text-white hover:bg-orange-700'
                              : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/40'
                          }`}
                          title={enSalida ? `En salida: ${cantidadSalida}` : 'Agregar a salida'}
                        >
                          <ArrowUpCircle className="w-5 h-5" />
                          {enSalida && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                              {cantidadSalida}
                            </span>
                          )}
                        </button>
                      )}
                      {esAdmin && (
                        <button onClick={() => abrirStock(p, 'ENTRADA')}
                          className="p-2.5 bg-jkr-accent-50 dark:bg-jkr-accent-900/20 text-jkr-accent-600 dark:text-jkr-accent-300 rounded-lg flex justify-center"
                          title="Aumentar stock">
                          <PackagePlus className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {filtrados.length === 0 && (
                <p className="text-center py-8 text-gray-400 text-sm">Sin resultados</p>
              )}
            </div>

            {/* ===== VISTA ESCRITORIO ===== */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-jkr-dark-900/50 text-gray-600 dark:text-gray-300">
                  <tr>
                    <th className="text-left px-4 py-3 w-16"></th>
                    <th className="text-left px-4 py-3">Código</th>
                    <th className="text-left px-4 py-3">Nombre</th>
                    <th className="text-left px-4 py-3">Categoría</th>
                    <th className="text-left px-4 py-3">Ubicación</th>
                    <th className="text-right px-4 py-3">Stock</th>
                    <th className="text-right px-4 py-3">Mínimo</th>
                    <th className="text-right px-4 py-3">Precio</th>
                    <th className="text-center px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => {
                    const bajoStock = p.stock < p.stockMinimo;
                    const enCarrito = estaEnCarrito(p.id);
                    const cantidadVenta = cantidadEnCarrito(p.id);
                    const enSalida = estaEnSalida(p.id);
                    const cantidadSalida = cantidadEnSalida(p.id);
                    const colorFila = enCarrito
                      ? 'bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30'
                      : enSalida && esAdmin
                        ? 'bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30'
                        : 'hover:bg-gray-50 dark:hover:bg-jkr-dark-700/50';

                    return (
                      <tr key={p.id} className={`border-t border-gray-200 dark:border-jkr-dark-700 transition-colors ${colorFila}`}>
                        <td className="px-4 py-2">
                          <ImagenProducto src={p.imagen} alt={p.nombre} size="md" />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">{p.codigo}</td>
                        <td className="px-4 py-3 font-medium text-jkr-dark-900 dark:text-white">{p.nombre}</td>
                        <td className="px-4 py-3"><span className="badge-info">{p.categoria}</span></td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded text-xs">
                            <MapPin className="w-3 h-3" /> {p.ubicacion}
                          </span>
                        </td>
                        <td className={`px-4 py-3 text-right font-bold ${bajoStock ? 'text-jkr-danger' : 'text-jkr-accent-600'}`}>{p.stock}</td>
                        <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">{p.stockMinimo}</td>
                        <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">Bs. {Number(p.precio).toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 justify-center">
                            {esAdmin && (
                              <button onClick={() => abrirEditar(p)}
                                className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="Editar">
                                <Pencil className="w-5 h-5" />
                              </button>
                            )}
                            {esAdmin && (
                              <button onClick={() => eliminar(p.id)}
                                className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Eliminar">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            )}
                            <button
                              onClick={() => agregarAlCarrito(p)}
                              disabled={p.stock <= 0}
                              className={`relative p-2 rounded-lg disabled:opacity-40 transition ${
                                enCarrito
                                  ? 'bg-green-600 text-white hover:bg-green-700'
                                  : 'text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
                              }`}
                              title={enCarrito ? `En venta: ${cantidadVenta}` : 'Agregar a venta'}
                            >
                              <ShoppingCart className="w-5 h-5" />
                              {enCarrito && (
                                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                  {cantidadVenta}
                                </span>
                              )}
                            </button>
                            {esAdmin && (
                              <button
                                onClick={() => agregarASalida(p)}
                                disabled={p.stock <= 0}
                                className={`relative p-2 rounded-lg disabled:opacity-40 transition ${
                                  enSalida
                                    ? 'bg-orange-600 text-white hover:bg-orange-700'
                                    : 'text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                                }`}
                                title={enSalida ? `En salida: ${cantidadSalida}` : 'Agregar a salida'}
                              >
                                <ArrowUpCircle className="w-5 h-5" />
                                {enSalida && (
                                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                    {cantidadSalida}
                                  </span>
                                )}
                              </button>
                            )}
                            {esAdmin && (
                              <button onClick={() => abrirStock(p, 'ENTRADA')}
                                className="p-2 text-jkr-accent-600 dark:text-jkr-accent-400 hover:bg-jkr-accent-50 dark:hover:bg-jkr-accent-900/20 rounded-lg" title="Aumentar stock">
                                <PackagePlus className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* ============ BARRAS FLOTANTES ============ */}
      {totalItems > 0 && (
        <button
          onClick={() => setVentaAbierta(true)}
          className="fixed bottom-4 right-4 z-30 flex items-center gap-2 bg-jkr-accent-600 hover:bg-jkr-accent-700 text-white px-4 py-3 rounded-full shadow-2xl font-medium animate-fade-in"
        >
          <ShoppingCart className="w-5 h-5" /> Ver venta ({totalItems})
        </button>
      )}
      {esAdmin && totalSalidas > 0 && (
        <button
          onClick={() => setSalidaAbierta(true)}
          className="fixed bottom-20 right-4 z-30 flex items-center gap-2 bg-jkr-danger hover:bg-red-600 text-white px-4 py-3 rounded-full shadow-2xl font-medium animate-fade-in"
        >
          <ArrowUpCircle className="w-5 h-5" /> Ver salidas ({totalSalidas})
        </button>
      )}

      {/* ============ TOAST ============ */}
      {toast && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in ${
          toast.tipo === 'error' ? 'bg-red-600' : toast.tipo === 'info' ? 'bg-jkr-primary-600' : 'bg-jkr-accent-600'
        } text-white`}>
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-medium">{toast.mensaje}</span>
        </div>
      )}

      {/* ============ MODALES ============ */}
      <ProductoFormModal
        abierto={modalForm}
        onCerrar={() => setModalForm(false)}
        onGuardar={guardarProducto}
        productoEditar={productoEditar}
        productosExistentes={productos}
      />

      {modalStock && (
        <StockModal
          abierto={!!modalStock}
          onCerrar={() => setModalStock(null)}
          producto={modalStock.producto}
          tipo={modalStock.tipo}
          onConfirmar={confirmarStock}
        />
      )}

      <EscanerModal
        abierto={mostrarEscanner}
        onCerrar={() => setMostrarEscanner(false)}
        productos={productos}
        onAccion={accionEscaner}
        soloVenta={!esAdmin}
      />

      <VentaPanel
        abierto={ventaAbierta}
        onCerrar={() => setVentaAbierta(false)}
        onConfirmar={confirmarVenta}
        cajaAbierta={cajaAbierta}
      />

      {esAdmin && (
        <SalidaPanel
          abierto={salidaAbierta}
          onCerrar={() => setSalidaAbierta(false)}
          onConfirmar={confirmarSalidas}
        />
      )}
    </div>
  );
}