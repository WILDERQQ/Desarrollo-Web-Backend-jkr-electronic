import { Controller, Get, Post, Body, Query, Req, UseGuards } from '@nestjs/common';
import { MovimientosService } from './movimientos.service';
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { CreateVentaDto } from './dto/create-venta.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('movimientos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MovimientosController {
  constructor(private movimientosService: MovimientosService) {}

  @Get()
  listar(
    @Query('tipo') tipo?: string,
    @Query('ubicacion') ubicacion?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.movimientosService.listar({ tipo, ubicacion, desde, hasta });
  }

  // Solo admin puede hacer entradas/salidas manuales
  @Post()
  @Roles('Administrador')
  registrar(@Body() dto: CreateMovimientoDto, @Req() req: any) {
    return this.movimientosService.registrar(dto, req.user.id);
  }

  // Ambos pueden vender
  @Post('venta')
  registrarVenta(@Body() dto: CreateVentaDto, @Req() req: any) {
    return this.movimientosService.registrarVenta(dto, req.user.id);
  }
}