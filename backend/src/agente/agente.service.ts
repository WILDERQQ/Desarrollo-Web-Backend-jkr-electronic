import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Producto } from '../productos/producto.entity';
import { Movimiento } from '../movimientos/movimiento.entity';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AgenteService {
  private genAI: GoogleGenerativeAI;

  constructor(
    @InjectRepository(Producto) private productosRepo: Repository<Producto>,
    @InjectRepository(Movimiento) private movimientosRepo: Repository<Movimiento>,
    private mailService: MailService,
  ) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY no está configurada en el .env');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async consultarProductos(pregunta: string) {
    const productos = await this.productosRepo.find({ where: { activo: true } });
    const palabras = pregunta.toLowerCase().split(' ').filter(p => p.length > 3);

    return productos.filter(p => {
      const texto = `${p.nombre} ${p.categoria} ${p.codigo}`.toLowerCase();
      return palabras.some(palabra => texto.includes(palabra));
    });
  }

  async obtenerContextoBD() {
    const productos = await this.productosRepo.find({ where: { activo: true } });
    const stockBajo = productos.filter(p => p.stock < p.stockMinimo);

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const ventasHoy = await this.movimientosRepo
      .createQueryBuilder('m')
      .where('m.tipo = :tipo', { tipo: 'SALIDA' })
      .andWhere('m.motivo = :motivo', { motivo: 'Venta' })
      .andWhere('m.fecha >= :hoy', { hoy })
      .getMany();

    const ventasPorProducto: Record<string, number> = {};
    ventasHoy.forEach(v => {
      ventasPorProducto[v.productoId] = (ventasPorProducto[v.productoId] || 0) + v.cantidad;
    });

    return {
      totalProductos: productos.length,
      stockBajo: stockBajo.map(p => ({ nombre: p.nombre, stock: p.stock, minimo: p.stockMinimo })),
      ventasHoy: ventasHoy.length,
      totalVentasHoy: ventasHoy.reduce((s, v) => s + Number(v.precio) * v.cantidad, 0),
      productos: productos.map(p => ({ nombre: p.nombre, stock: p.stock, precio: Number(p.precio), categoria: p.categoria })),
      ventasPorProducto,
    };
  }

  async consultar(pregunta: string, sessionId: string) {
    const contexto = await this.obtenerContextoBD();
    const productosEncontrados = await this.consultarProductos(pregunta);

    const model = this.genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `
Eres el asistente inteligente de JKR Electronic, un sistema de inventario de componentes de robótica.
Responde en español, de forma clara y concisa. Si no sabes algo, di que no tienes esa información.

CONTEXTO ACTUAL DE LA BASE DE DATOS:
- Total de productos activos: ${contexto.totalProductos}
- Ventas hoy: ${contexto.ventasHoy} (Bs. ${contexto.totalVentasHoy.toFixed(2)})
- Productos con stock bajo: ${contexto.stockBajo.map(p => `${p.nombre} (stock: ${p.stock}/${p.minimo})`).join(', ') || 'ninguno'}
- Productos similares a la búsqueda: ${productosEncontrados.map(p => p.nombre).join(', ') || 'ninguno'}

LISTA COMPLETA DE PRODUCTOS:
${contexto.productos.map(p => `- ${p.nombre}: stock ${p.stock}, precio Bs. ${p.precio.toFixed(2)}, categoría ${p.categoria}`).join('\n')}

PREGUNTA DEL USUARIO:
${pregunta}

Responde:`;

    const result = await model.generateContent(prompt);
    const respuesta = result.response.text();

    return {
      respuesta,
      sessionId,
      productosEncontrados: productosEncontrados.slice(0, 5).map(p => ({ nombre: p.nombre, stock: p.stock, precio: Number(p.precio) })),
    };
  }

  async generarRecomendaciones() {
    const productos = await this.productosRepo.find({ where: { activo: true } });
    const stockBajo = productos.filter(p => p.stock < p.stockMinimo);

    if (stockBajo.length === 0) {
      return { mensaje: 'Todo el inventario está en niveles óptimos', productos: [] };
    }

    const model = this.genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const prompt = `
Eres el asistente de JKR Electronic. Genera una lista de compras recomendada en español para estos productos con stock bajo.
Para cada producto, sugiere una cantidad a comprar (entre 2x y 3x el stock mínimo) y justifica brevemente.

Productos con stock bajo:
${stockBajo.map(p => `- ${p.nombre} (stock: ${p.stock}, mínimo: ${p.stockMinimo}, precio: Bs. ${Number(p.precio).toFixed(2)})`).join('\n')}

Responde con una lista clara y accionable.`;

    const result = await model.generateContent(prompt);
    const recomendacion = result.response.text();

    return {
      mensaje: recomendacion,
      productos: stockBajo.map(p => ({ nombre: p.nombre, stock: p.stock, minimo: p.stockMinimo })),
    };
  }

  async notificarStockBajo() {
    const productos = await this.productosRepo.find({ where: { activo: true } });
    const stockBajo = productos.filter(p => p.stock < p.stockMinimo);

    if (stockBajo.length === 0) return { enviado: false };

    const { mensaje } = await this.generarRecomendaciones();

    await this.mailService.enviarCorreo(
      process.env.ADMIN_EMAIL || 'wilderquelcaquispe@gmail.com',
      '⚠️ Alerta de stock bajo - JKR Electronic',
      `<div style="font-family: Arial; padding: 20px;">
        <h2 style="color: #EF4444;">Productos con stock crítico</h2>
        <p>${stockBajo.length} productos necesitan reabastecerse:</p>
        <ul>
          ${stockBajo.map(p => `<li><strong>${p.nombre}</strong>: quedan ${p.stock} (mínimo ${p.stockMinimo})</li>`).join('')}
        </ul>
        <h3>Recomendaciones del asistente:</h3>
        <p>${mensaje.replace(/\n/g, '<br>')}</p>
      </div>`,
    );

    return { enviado: true, cantidad: stockBajo.length };
  }
}