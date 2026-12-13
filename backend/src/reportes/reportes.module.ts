import { Module } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';
import { ProductosModule } from '../productos/productos.module';
import { MovimientosModule } from '../movimientos/movimientos.module';

@Module({
  imports: [ProductosModule, MovimientosModule],
  providers: [ReportesService],
  controllers: [ReportesController],
})
export class ReportesModule {}