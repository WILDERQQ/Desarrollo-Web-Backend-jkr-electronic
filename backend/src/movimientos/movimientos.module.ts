import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MovimientosService } from './movimientos.service';
import { MovimientosController } from './movimientos.controller';
import { Movimiento } from './movimiento.entity';
import { Producto } from '../productos/producto.entity';
import { Caja } from '../cajas/caja.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Movimiento, Producto, Caja])],
  providers: [MovimientosService],
  controllers: [MovimientosController],
  exports: [MovimientosService],
})
export class MovimientosModule {}