// src/reportes/reportes.service.ts
import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit-table';
import { ProductosService } from '../productos/productos.service';
import { MovimientosService } from '../movimientos/movimientos.service';

@Injectable()
export class ReportesService {
  constructor(
    private productosService: ProductosService,
    private movimientosService: MovimientosService,
  ) {}

  // ============ INVENTARIO ACTUAL ============
  async generarInventario(ubicacion: string): Promise<Buffer> {
    const productos = await this.productosService.listar(ubicacion);
    const total = productos.reduce(
      (sum, p) => sum + Number(p.precio) * p.stock,
      0,
    );

    return this.crearPDF(
      'Inventario Actual',
      `Ubicación: ${ubicacion === 'ambos' ? 'Tienda + Almacén' : ubicacion}`,
      async (doc) => {
        if (productos.length === 0) {
          doc.fontSize(12).fillColor('#111827').text('No hay productos en esta ubicación.', { align: 'center' });
          return;
        }

        await doc.table(
          {
            headers: ['Código', 'Producto', 'Categoría', 'Stock', 'Precio', 'Subtotal'],
            rows: productos.map((p) => [
              p.codigo,
              p.nombre,
              p.categoria,
              String(p.stock),
              `Bs. ${Number(p.precio).toFixed(2)}`,
              `Bs. ${(Number(p.precio) * p.stock).toFixed(2)}`,
            ]),
          },
          {
            width: 500,
            columnsSize: [60, 150, 80, 50, 70, 90],
            prepareHeader: () => doc.font('Helvetica-Bold').fontSize(9).fillColor('#111827'),
            prepareRow: () => doc.font('Helvetica').fontSize(8).fillColor('#111827'),
          },
        );

        doc.moveDown();
        doc
          .fontSize(12)
          .font('Helvetica-Bold')
          .fillColor('#111827')
          .text(`TOTAL: Bs. ${total.toFixed(2)}`, { align: 'right' });
      },
    );
  }

  // ============ BAJO STOCK ============
  async generarBajoStock(ubicacion: string): Promise<Buffer> {
    const productos = await this.productosService.listar(ubicacion);
    const bajos = productos.filter((p) => p.stock < p.stockMinimo);

    return this.crearPDF(
      'Productos con Bajo Stock',
      `Ubicación: ${ubicacion === 'ambos' ? 'Tienda + Almacén' : ubicacion}`,
      async (doc) => {
        if (bajos.length === 0) {
          doc
            .fontSize(12)
            .fillColor('#10B981')
            .text('✅ No hay productos con stock bajo en esta ubicación.', { align: 'center' });
          return;
        }

        await doc.table(
          {
            headers: ['Código', 'Producto', 'Stock', 'Mínimo', 'Faltan'],
            rows: bajos.map((p) => [
              p.codigo,
              p.nombre,
              String(p.stock),
              String(p.stockMinimo),
              String(p.stockMinimo - p.stock),
            ]),
          },
          {
            width: 500,
            columnsSize: [70, 220, 60, 70, 80],
            prepareHeader: () => doc.font('Helvetica-Bold').fontSize(9).fillColor('#111827'),
            prepareRow: () => doc.font('Helvetica').fontSize(8).fillColor('#111827'),
          },
        );

        doc.moveDown();
        doc
          .fontSize(12)
          .font('Helvetica-Bold')
          .fillColor('#EF4444')
          .text(`Total productos con bajo stock: ${bajos.length}`, { align: 'right' });
      },
    );
  }

  // ============ MOVIMIENTOS POR FECHA ============
  async generarMovimientos(
    ubicacion: string,
    desde?: string,
    hasta?: string,
  ): Promise<Buffer> {
    const movs = await this.movimientosService.listar({
      ubicacion,
      desde,
      hasta,
    });

    const totalEntradas = movs
      .filter((m) => m.tipo === 'ENTRADA')
      .reduce((sum, m) => sum + Number(m.precio || 0) * m.cantidad, 0);
    const totalSalidas = movs
      .filter((m) => m.tipo === 'SALIDA')
      .reduce((sum, m) => sum + Number(m.precio || 0) * m.cantidad, 0);

    return this.crearPDF(
      'Movimientos por Fecha',
      `Ubicación: ${ubicacion === 'ambos' ? 'Tienda + Almacén' : ubicacion}${
        desde && hasta ? ` | Desde: ${desde} Hasta: ${hasta}` : ''
      }`,
      async (doc) => {
        if (movs.length === 0) {
          doc
            .fontSize(12)
            .fillColor('#6B7280')
            .text('No hay movimientos en este rango de fechas.', { align: 'center' });
          return;
        }

        await doc.table(
          {
            headers: ['Fecha', 'Tipo', 'Producto', 'Cant.', 'Precio', 'Motivo', 'Usuario'],
            rows: movs.map((m) => [
              new Date(m.fecha).toLocaleDateString('es-ES'),
              m.tipo,
              m.producto?.nombre || '—',
              String(m.cantidad),
              `Bs. ${Number(m.precio || 0).toFixed(2)}`,
              m.motivo,
              m.usuario?.nombre || '—',
            ]),
          },
          {
            width: 500,
            columnsSize: [60, 50, 120, 35, 55, 100, 80],
            prepareHeader: () => doc.font('Helvetica-Bold').fontSize(8).fillColor('#111827'),
            prepareRow: () => doc.font('Helvetica').fontSize(7).fillColor('#111827'),
          },
        );

        doc.moveDown();
        doc.fontSize(10).font('Helvetica-Bold');
        doc.fillColor('#10B981').text(`Total entradas: Bs. ${totalEntradas.toFixed(2)}`, { align: 'right' });
        doc.fillColor('#EF4444').text(`Total salidas: Bs. ${totalSalidas.toFixed(2)}`, { align: 'right' });
      },
    );
  }

  // ============ HELPER: Crear PDF ============
  private crearPDF(
    titulo: string,
    subtitulo: string,
    contenido: (doc: any) => Promise<void> | void,
  ): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        const chunks: Buffer[] = [];
        doc.on('data', (c) => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Cabecera
        doc
          .fontSize(20)
          .font('Helvetica-Bold')
          .fillColor('#1E40AF')
          .text('JKR Electronic', { align: 'center' });
        doc
          .fontSize(14)
          .fillColor('#111827')
          .text(titulo, { align: 'center' });
        doc
          .fontSize(10)
          .font('Helvetica')
          .fillColor('#6B7280')
          .text(subtitulo, { align: 'center' });
        doc
          .fontSize(9)
          .text(`Generado: ${new Date().toLocaleString('es-ES')}`, { align: 'center' });
        doc.moveDown();
        doc
          .moveTo(40, doc.y)
          .lineTo(555, doc.y)
          .strokeColor('#E5E7EB')
          .lineWidth(1)
          .stroke();
        doc.moveDown();

        await contenido(doc);

        doc.moveDown();
        doc
          .fontSize(8)
          .fillColor('#9CA3AF')
          .text('JKR Electronic — Sistema de Gestión de Inventario', { align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}