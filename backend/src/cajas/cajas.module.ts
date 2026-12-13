import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CajasService } from './cajas.service';
import { CajasController } from './cajas.controller';
import { Caja } from './caja.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Caja])],
  providers: [CajasService],
  controllers: [CajasController],
  exports: [CajasService],
})
export class CajasModule {}