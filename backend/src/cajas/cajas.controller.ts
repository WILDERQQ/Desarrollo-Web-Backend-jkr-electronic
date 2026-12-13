// src/cajas/cajas.controller.ts
import {
  Controller, Get, Post, Body, Param, ParseIntPipe,
  UseGuards, Req,
} from '@nestjs/common';
import { CajasService } from './cajas.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('cajas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CajasController {
  
  constructor(private cajasService: CajasService) {}

  @Get('mi-caja')
  miCaja(@Req() req: any) {
    return this.cajasService.obtenerAbierta(req.user.id);
  }

  @Post('abrir')
  abrir(@Body() dto: any, @Req() req: any) {
    return this.cajasService.abrir({
      ...dto,
      vendedorId: req.user.id,
      vendedorNombre: req.user.email,
    });
  }

  @Post('cerrar/:id')
  cerrar(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.cajasService.cerrar(id, dto);
  }

  @Get()
  @Roles('Administrador')
  listar() {
    return this.cajasService.listar();
  }

  // Endpoint para ingresar/retirar efectivo (solo admin)
  @Post(':id/movimiento')
  @Roles('Administrador')
  registrarMovimiento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { tipo: string; monto: number; motivo: string; nota?: string },
    @Req() req: any,
  ) {
    return this.cajasService.registrarMovimiento(id, {
      ...dto,
      adminNombre: req.user.email,
    });
  }
}