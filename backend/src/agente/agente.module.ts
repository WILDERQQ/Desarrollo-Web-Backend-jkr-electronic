import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgenteService } from './agente.service';
import { AgenteController } from './agente.controller';
import { Producto } from '../productos/producto.entity';
import { Movimiento } from '../movimientos/movimiento.entity';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto, Movimiento]),
    MailModule,
  ],
  providers: [AgenteService],
  controllers: [AgenteController],
})
export class AgenteModule {}