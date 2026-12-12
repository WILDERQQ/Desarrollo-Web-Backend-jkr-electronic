// src/utils/generarReporte.js

// Formatea un número a Bs.
const formatearBs = (n) => `Bs. ${Number(n || 0).toFixed(2)}`;

// Formatea una fecha ISO
const formatearFecha = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-ES', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

// Genera la cabecera del reporte
const cabecera = (titulo, ubicacion, extra = '') => {
  const fecha = new Date().toLocaleString('es-ES');
  const ubic = ubicacion === 'ambos' ? 'AMBOS (Tienda + Almacén)'
    : ubicacion === 'tienda' ? 'TIENDA'
    : 'ALMACÉN';
  return `
================================================================
  JKR ELECTRONIC - ${titulo.toUpperCase()}
================================================================
  Ubicación: ${ubic}
  Generado: ${fecha}
  Generado por: SISTEMA JKR${extra ? `\n  ${extra}` : ''}
================================================================

`;
};

// Descarga el archivo
const descargarArchivo = (contenido, nombreArchivo) => {
  const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ============ REPORTE: INVENTARIO ACTUAL ============
export const generarInventarioActual = (productos, ubicacion) => {
  // Filtrar por ubicación
  const filtrados = ubicacion === 'ambos'
    ? productos
    : productos.filter((p) => p.ubicacion.toLowerCase() === ubicacion);

  const totalValor = filtrados.reduce((sum, p) => sum + p.precio * p.stock, 0);

  let contenido = cabecera('Inventario Actual', ubicacion);
  contenido += `TOTAL PRODUCTOS: ${filtrados.length}\n`;
  contenido += `VALOR TOTAL DEL INVENTARIO: ${formatearBs(totalValor)}\n\n`;
  contenido += '─'.repeat(80) + '\n';
  contenido += 'CÓDIGO      | PRODUCTO                              | CATEGORÍA     | STOCK | PRECIO     | SUBTOTAL\n';
  contenido += '─'.repeat(80) + '\n';

  filtrados.forEach((p) => {
    const codigo = p.codigo.padEnd(11);
    const nombre = p.nombre.substring(0, 36).padEnd(37);
    const categoria = p.categoria.substring(0, 13).padEnd(13);
    const stock = String(p.stock).padStart(5);
    const precio = formatearBs(p.precio).padStart(12);
    const subtotal = formatearBs(p.precio * p.stock).padStart(12);
    contenido += `${codigo} | ${nombre} | ${categoria} | ${stock} | ${precio} | ${subtotal}\n`;
  });

  contenido += '─'.repeat(80) + '\n';
  contenido += `\nTotal en ${ubicacion === 'ambos' ? 'ambas ubicaciones' : ubicacion}: ${formatearBs(totalValor)}\n`;
  contenido += `\nGenerado el ${new Date().toLocaleString('es-ES')}\n`;

  descargarArchivo(contenido, `inventario-${ubicacion}-${Date.now()}.txt`);
};

// ============ REPORTE: BAJO STOCK ============
export const generarBajoStock = (productos, ubicacion) => {
  const filtrados = productos
    .filter((p) => p.stock < p.stockMinimo)
    .filter((p) => ubicacion === 'ambos' || p.ubicacion.toLowerCase() === ubicacion);

  let contenido = cabecera('Productos con Bajo Stock', ubicacion);
  contenido += `PRODUCTOS CON STOCK BAJO: ${filtrados.length}\n`;
  contenido += `(Productos cuyo stock actual está por debajo del mínimo establecido)\n\n`;

  if (filtrados.length === 0) {
    contenido += '✅ ¡No hay productos con stock bajo en esta ubicación!\n';
  } else {
    contenido += '─'.repeat(80) + '\n';
    contenido += 'CÓDIGO      | PRODUCTO                              | STOCK | MÍNIMO | FALTAN\n';
    contenido += '─'.repeat(80) + '\n';

    filtrados.forEach((p) => {
      const codigo = p.codigo.padEnd(11);
      const nombre = p.nombre.substring(0, 36).padEnd(37);
      const stock = String(p.stock).padStart(5);
      const minimo = String(p.stockMinimo).padStart(6);
      const faltan = String(p.stockMinimo - p.stock).padStart(7);
      contenido += `${codigo} | ${nombre} | ${stock} | ${minimo} | ${faltan}\n`;
    });

    contenido += '─'.repeat(80) + '\n';
  }

  contenido += `\nGenerado el ${new Date().toLocaleString('es-ES')}\n`;
  descargarArchivo(contenido, `bajo-stock-${ubicacion}-${Date.now()}.txt`);
};

// ============ REPORTE: MOVIMIENTOS POR FECHA ============
export const generarMovimientosFecha = (movimientos, ubicacion, fechaInicio, fechaFin) => {
  const inicio = new Date(fechaInicio + 'T00:00:00');
  const fin = new Date(fechaFin + 'T23:59:59');

  const filtrados = movimientos.filter((m) => {
    const fechaMov = new Date(m.fecha);
    const enRango = fechaMov >= inicio && fechaMov <= fin;
    const enUbicacion = ubicacion === 'ambos' ||
      (m.ubicacion && m.ubicacion.toLowerCase() === ubicacion);
    return enRango && enUbicacion;
  });

  const totalEntradas = filtrados.filter((m) => m.tipo === 'ENTRADA')
    .reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);
  const totalSalidas = filtrados.filter((m) => m.tipo === 'SALIDA')
    .reduce((sum, m) => sum + (m.precio || 0) * m.cantidad, 0);

  let contenido = cabecera(
    'Movimientos por Fecha',
    ubicacion,
    `Rango: ${fechaInicio} → ${fechaFin}`
  );
  contenido += `TOTAL MOVIMIENTOS: ${filtrados.length}\n`;
  contenido += `VALOR ENTRADAS: ${formatearBs(totalEntradas)}\n`;
  contenido += `VALOR SALIDAS: ${formatearBs(totalSalidas)}\n\n`;
  contenido += '─'.repeat(80) + '\n';
  contenido += 'FECHA              | TIPO    | PRODUCTO                       | CANT | MOTIVO\n';
  contenido += '─'.repeat(80) + '\n';

  filtrados.forEach((m) => {
    const fecha = formatearFecha(m.fecha).padEnd(18);
    const tipo = (m.tipo || '').padEnd(7);
    const producto = (m.producto || '').substring(0, 30).padEnd(30);
    const cant = String(m.cantidad).padStart(4);
    const motivo = (m.motivo || '—').substring(0, 25);
    contenido += `${fecha} | ${tipo} | ${producto} | ${cant} | ${motivo}\n`;
  });

  contenido += '─'.repeat(80) + '\n';
  contenido += `\nGenerado el ${new Date().toLocaleString('es-ES')}\n`;

  descargarArchivo(
    contenido,
    `movimientos-${ubicacion}-${fechaInicio}_${fechaFin}.txt`
  );
};