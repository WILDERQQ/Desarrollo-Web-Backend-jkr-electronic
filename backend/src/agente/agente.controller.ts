import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { AgenteService } from './agente.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('agente')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgenteController {
  constructor(private agenteService: AgenteService) {}

  @Post('consultar')
  consultar(@Body() body: { pregunta: string; sessionId: string }) {
    return this.agenteService.consultar(body.pregunta, body.sessionId || 'default');
  }

  @Get('recomendaciones')
  recomendaciones() {
    return this.agenteService.generarRecomendaciones();
  }

  @Post('notificar-stock-bajo')
  @Roles('Administrador')
  notificar() {
    return this.agenteService.notificarStockBajo();
  }
}