import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Movimiento } from './movimiento.entity';
import { Producto } from '../productos/producto.entity';
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { CreateVentaDto } from './dto/create-venta.dto';
import { Caja } from '../cajas/caja.entity';

@Injectable()
export class MovimientosService {
  constructor(
    @InjectRepository(Movimiento)
    private movimientosRepo: Repository<Movimiento>,
    @InjectRepository(Producto)
    private productosRepo: Repository<Producto>,
    @InjectRepository(Caja)
    private cajasRepo: Repository<Caja>,
    private dataSource: DataSource,
  ) {}

  // Listar con filtros
  async listar(filtros: { tipo?: string; ubicacion?: string; desde?: string; hasta?: string }) {
    const query = this.movimientosRepo.createQueryBuilder('m')
      .leftJoinAndSelect('m.producto', 'producto')
      .leftJoinAndSelect('m.usuario', 'usuario')
      .orderBy('m.fecha', 'DESC');

    if (filtros.tipo) {
      query.andWhere('m.tipo = :tipo', { tipo: filtros.tipo });
    }
    if (filtros.ubicacion && filtros.ubicacion !== 'ambos') {
      query.andWhere('LOWER(m.ubicacion) = LOWER(:ubicacion)', { ubicacion: filtros.ubicacion });
    }
    if (filtros.desde) {
      query.andWhere('m.fecha >= :desde', { desde: filtros.desde });
    }
    if (filtros.hasta) {
      query.andWhere('m.fecha <= :hasta', { hasta: filtros.hasta });
    }

    return query.getMany();
  }

  // Registrar movimiento individual (entrada o salida manual)
  async registrar(dto: CreateMovimientoDto, usuarioId: number) {
    // Usar transacción para asegurar consistencia
    return this.dataSource.transaction(async (manager) => {
      const producto = await manager.findOne(Producto, { where: { id: dto.productoId, activo: true } });
      if (!producto) throw new NotFoundException('Producto no encontrado');

      // Validar stock para salidas
      if (dto.tipo === 'SALIDA' && producto.stock < dto.cantidad) {
        throw new BadRequestException(`Stock insuficiente. Disponible: ${producto.stock}`);
      }

      // Actualizar stock
      if (dto.tipo === 'ENTRADA') {
        producto.stock += dto.cantidad;
      } else {
        producto.stock -= dto.cantidad;
      }
      await manager.save(producto);

      // Guardar movimiento
      const movimiento = manager.create(Movimiento, {
        ...dto,
        precio: dto.precio || producto.precio,
        usuarioId,
        ubicacion: dto.ubicacion || producto.ubicacion,
      });
      return manager.save(movimiento);
    });
  }

  // Registrar venta (carrito múltiple)
  async registrarVenta(dto: CreateVentaDto, usuarioId: number) {
    return this.dataSource.transaction(async (manager) => {
      const grupoVenta = `V-${Date.now()}`;
      const movimientos: Movimiento[] = [];

      for (const item of dto.items) {
        const producto = await manager.findOne(Producto, {
          where: { id: item.productoId, activo: true },
        });
        if (!producto) throw new NotFoundException(`Producto ${item.productoId} no encontrado`);
        if (producto.stock < item.cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`
          );
        }

        producto.stock -= item.cantidad;
        await manager.save(producto);

        const mov = manager.create(Movimiento, {
          tipo: 'SALIDA',
          productoId: producto.id,
          cantidad: item.cantidad,
          precio: producto.precio,
          motivo: 'Venta',
          ubicacion: producto.ubicacion,
          usuarioId,
          grupoVenta,
        });
        movimientos.push(await manager.save(mov));
      }

      // Calcular total
      const total = movimientos.reduce(
        (sum, m) => sum + Number(m.precio) * m.cantidad,
        0
      );

      // 👇 ACTUALIZAR LA CAJA ABIERTA DEL VENDEDOR
      const caja = await manager.findOne(Caja, {
        where: { vendedorId: usuarioId, estado: 'ABIERTA' },
      });

      if (caja) {
        if (dto.metodoPago === 'EFECTIVO') {
          caja.ventasEfectivo = Number(caja.ventasEfectivo) + total;
        } else {
          caja.ventasQr = Number(caja.ventasQr) + total;
        }
        await manager.save(caja);
      }

      const cambio =
        dto.metodoPago === 'EFECTIVO' && dto.efectivoRecibido
          ? dto.efectivoRecibido - total
          : 0;

      return {
        grupoVenta,
        total,
        cambio,
        metodoPago: dto.metodoPago,
        movimientos,
      };
    });
  }
}