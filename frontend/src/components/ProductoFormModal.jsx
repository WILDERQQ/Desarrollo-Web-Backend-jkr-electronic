import { useState, useEffect } from 'react';
import { X, Camera, Upload, ScanLine } from 'lucide-react';
import ImagenProducto from './ImagenProducto';
import EscanerModal from './EscanerModal';
import api from '../api/cliente';

const CATEGORIAS = ['Placas', 'Sensores', 'Actuadores', 'Componentes', 'Cables', 'Prototipado', 'Herramientas'];

export default function ProductoFormModal({ abierto, onCerrar, onGuardar, productoEditar, productosExistentes }) {
  const esEdicion = Boolean(productoEditar);
  const [form, setForm] = useState({ codigo: '', nombre: '', categoria: '', ubicacion: 'Tienda', stock: '', stockMinimo: '', precio: '', imagen: '' });
  const [preview, setPreview] = useState(null);
  const [escanerAbierto, setEscanerAbierto] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => {
    if (abierto) {
      if (productoEditar) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setForm({
          codigo: productoEditar.codigo, nombre: productoEditar.nombre,
          categoria: productoEditar.categoria, ubicacion: productoEditar.ubicacion,
          stock: productoEditar.stock, stockMinimo: productoEditar.stockMinimo,
          precio: productoEditar.precio, imagen: productoEditar.imagen || ''
        });
        setPreview(productoEditar.imagen || null);
      } else {
        setForm({ codigo: '', nombre: '', categoria: '', ubicacion: 'Tienda', stock: '', stockMinimo: '', precio: '', imagen: '' });
        setPreview(null);
      }
    }
  }, [abierto, productoEditar]);

  if (!abierto) return null;

  const generarCodigo = () => {
    const num = Math.floor(Math.random() * 9000) + 1000;
    return `PROD-${num}`;
  };

  // Subir imagen a Cloudinary
  const handleSubirImagen = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSubiendo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post('/productos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPreview(data.url);
      setForm({ ...form, imagen: data.url });
    } catch (err) {
      alert(err.response?.data?.message || 'Error al subir la imagen');
    } finally {
      setSubiendo(false);
    }
  };

  // Cuando se escanea un código en el formulario
  const handleCodigoEscaneado = (codigo) => {
    if (!esEdicion) {
      const existe = productosExistentes.find(
        (p) => p.codigo.toLowerCase() === codigo.toLowerCase()
      );
      if (existe) {
        alert(`⚠️ Este código ya está registrado con: ${existe.nombre}`);
        return;
      }
    }
    setForm({ ...form, codigo });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let codigoFinal = form.codigo.trim().toUpperCase();
    if (!codigoFinal) codigoFinal = generarCodigo();

    if (!esEdicion) {
      const existe = productosExistentes.some(
        (p) => p.codigo.toLowerCase() === codigoFinal.toLowerCase()
      );
      if (existe) {
        alert(`El código ${codigoFinal} ya existe. Usa otro o déjalo vacío para generar uno automático.`);
        return;
      }
    }

    const datos = {
      ...form,
      codigo: codigoFinal,
      stock: Number(form.stock),
      stockMinimo: Number(form.stockMinimo),
      precio: Number(form.precio),
      imagen: form.imagen || '',
    };

    onGuardar(datos, esEdicion);
    onCerrar();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div className="bg-white dark:bg-jkr-dark-800 rounded-t-2xl sm:rounded-xl w-full sm:max-w-lg max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-jkr-dark-700 sticky top-0 bg-white dark:bg-jkr-dark-800 z-10">
          <h2 className="text-lg font-bold text-jkr-dark-900 dark:text-white">
            {esEdicion ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button onClick={onCerrar} className="p-1 hover:bg-gray-100 dark:hover:bg-jkr-dark-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Imagen */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Imagen del producto
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <ImagenProducto src={preview} alt="Preview" size="xl" />
              <div className="flex-1 w-full space-y-2">
                <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-jkr-primary-400 dark:border-jkr-primary-600 text-jkr-primary-600 dark:text-jkr-primary-400 rounded-lg font-medium hover:bg-jkr-primary-50 dark:hover:bg-jkr-primary-900/20 cursor-pointer">
                  <Upload className="w-5 h-5" />
                  <span>{subiendo ? 'Subiendo...' : 'Subir imagen'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSubirImagen}
                    className="hidden"
                    disabled={subiendo}
                  />
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-jkr-accent-400 dark:border-jkr-accent-600 text-jkr-accent-600 dark:text-jkr-accent-400 rounded-lg font-medium hover:bg-jkr-accent-50 dark:hover:bg-jkr-accent-900/20 cursor-pointer sm:hidden">
                  <Camera className="w-5 h-5" />
                  <span>Tomar foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleSubirImagen}
                    className="hidden"
                    disabled={subiendo}
                  />
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Sube una foto del producto (JPG, PNG). Se guardará en Cloudinary.
                </p>
              </div>
            </div>
          </div>

          {/* Código con botón de escanear */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Código de barras / QR
            </label>
            <div className="flex gap-2">
              <input type="text" value={form.codigo}
                onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                placeholder="Dejar vacío para generar automático"
                className="input-field flex-1" />
              <button type="button" onClick={() => setEscanerAbierto(true)}
                className="px-3 py-2 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white rounded-lg font-medium flex items-center gap-1 flex-shrink-0"
                title="Escanear código">
                <ScanLine className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Si no tienes código, déjalo vacío y el sistema generará uno.
            </p>
          </div>

          {/* Nombre y Categoría */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input required type="text" value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Arduino Uno R3" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                Categoría <span className="text-red-500">*</span>
              </label>
              <select required value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="input-field">
                <option value="">Selecciona</option>
                {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Ubicación */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Ubicación <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['Tienda', 'Almacén'].map((u) => (
                <button key={u} type="button" onClick={() => setForm({ ...form, ubicacion: u })}
                  className={`px-4 py-2.5 rounded-lg font-medium border-2 transition ${
                    form.ubicacion === u
                      ? 'border-jkr-primary-600 bg-jkr-primary-50 dark:bg-jkr-primary-900/30 text-jkr-primary-700 dark:text-jkr-primary-300'
                      : 'border-gray-300 dark:border-jkr-dark-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-jkr-dark-700'
                  }`}>{u}</button>
              ))}
            </div>
          </div>

          {/* Stock y Stock mínimo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                Stock actual <span className="text-red-500">*</span>
              </label>
              <input required type="number" min="0" value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="15" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
                Stock mínimo <span className="text-red-500">*</span>
              </label>
              <input required type="number" min="0" value={form.stockMinimo}
                onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })}
                placeholder="5" className="input-field" />
            </div>
          </div>

          {/* Precio */}
          <div>
            <label className="block text-sm font-medium text-jkr-dark-900 dark:text-white mb-1">
              Precio unitario (Bs.) <span className="text-red-500">*</span>
            </label>
            <input required type="number" step="0.01" min="0" value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              placeholder="50.00" className="input-field" />
          </div>

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onCerrar}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-jkr-dark-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-jkr-dark-700">
              Cancelar
            </button>
            <button type="submit"
              disabled={subiendo}
              className="flex-1 bg-jkr-primary-600 hover:bg-jkr-primary-700 text-white px-4 py-2.5 rounded-lg font-medium disabled:opacity-50">
              {esEdicion ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </div>

      {/* Escáner dentro del formulario */}
      <EscanerModal
        abierto={escanerAbierto}
        onCerrar={() => setEscanerAbierto(false)}
        productos={productosExistentes}
        onAccion={(accion, prod) => {
          if (accion === 'nuevo' || accion === 'codigo') {
            handleCodigoEscaneado(prod.codigo);
          } else if (prod.codigo) {
            handleCodigoEscaneado(prod.codigo);
          }
          setEscanerAbierto(false);
        }}
        modoFormulario={true}
      />
    </div>
  );
}