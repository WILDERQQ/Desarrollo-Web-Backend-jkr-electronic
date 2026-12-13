// src/productos/productos.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from './producto.entity';
import { Movimiento } from '../movimientos/movimiento.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto)
    private productosRepo: Repository<Producto>,
    @InjectRepository(Movimiento)
    private movimientosRepo: Repository<Movimiento>,
  ) {}

  // ============ LISTAR (con normalización de tildes) ============
  async listar(ubicacion?: string) {
    const query = this.productosRepo.createQueryBuilder('p')
      .where('p.activo = :activo', { activo: true })
      .orderBy('p.fechaCreacion', 'DESC');

    if (ubicacion && ubicacion !== 'ambos') {
      const normalizada = ubicacion
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      query.andWhere(
        "LOWER(TRANSLATE(p.ubicacion, 'áéíóúÁÉÍÓÚ', 'aeiouAEIOU')) = :ubicacion",
        { ubicacion: normalizada },
      );
    }

    return query.getMany();
  }

  // ============ OBTENER ============
  async obtener(id: number) {
    const producto = await this.productosRepo.findOne({ where: { id, activo: true } });
    if (!producto) throw new NotFoundException('Producto no encontrado');
    return producto;
  }

  // ============ CREAR (con movimiento de entrada inicial) ============
  async crear(dto: CreateProductoDto, usuarioId?: number) {
    const existe = await this.productosRepo.findOne({ where: { codigo: dto.codigo } });
    if (existe) {
      throw new BadRequestException(`El código ${dto.codigo} ya existe`);
    }

    const producto = this.productosRepo.create(dto);
    await this.productosRepo.save(producto);

    if (producto.stock > 0) {
      const movimiento = this.movimientosRepo.create({
        tipo: 'ENTRADA',
        productoId: producto.id,
        cantidad: producto.stock,
        precio: producto.precio,
        motivo: 'Stock inicial',
        ubicacion: producto.ubicacion,
        usuarioId: usuarioId,
      });
      await this.movimientosRepo.save(movimiento);
    }

    return producto;
  }

  // ============ ACTUALIZAR ============
  async actualizar(id: number, dto: UpdateProductoDto) {
    const producto = await this.obtener(id);
    Object.assign(producto, dto);
    return this.productosRepo.save(producto);
  }

  // ============ ELIMINAR (lógico) ============
  async eliminar(id: number) {
    const producto = await this.obtener(id);
    producto.activo = false;
    await this.productosRepo.save(producto);
    return { mensaje: 'Producto eliminado (lógicamente)', id };
  }

  // ============ AUMENTAR STOCK (con movimiento de entrada) ============
  async aumentarStock(id: number, cantidad: number, usuarioId?: number) {
    const producto = await this.obtener(id);
    producto.stock += cantidad;
    await this.productosRepo.save(producto);

    const movimiento = this.movimientosRepo.create({
      tipo: 'ENTRADA',
      productoId: producto.id,
      cantidad,
      precio: producto.precio,
      motivo: 'Compra a proveedor',
      ubicacion: producto.ubicacion,
      usuarioId: usuarioId,
    });
    await this.movimientosRepo.save(movimiento);

    return producto;
  }

  // ============ DESCONTAR STOCK (para ventas) ============
  async descontarStock(id: number, cantidad: number) {
    const producto = await this.obtener(id);
    if (producto.stock < cantidad) {
      throw new BadRequestException(`Stock insuficiente. Disponible: ${producto.stock}`);
    }
    producto.stock -= cantidad;
    return this.productosRepo.save(producto);
  }
}