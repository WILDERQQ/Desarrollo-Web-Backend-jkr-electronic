import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ReportesService } from './reportes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('reportes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
export class ReportesController {
  constructor(private service: ReportesService) {}

  @Get('inventario')
  async inventario(
    @Query('ubicacion') ubicacion = 'ambos',
    @Query('preview') preview: string,
    @Res() res: Response,
  ) {
    const pdf = await this.service.generarInventario(ubicacion);
    this.responder(res, pdf, 'inventario', preview === 'true');
  }

  @Get('bajo-stock')
  async bajoStock(
    @Query('ubicacion') ubicacion = 'ambos',
    @Query('preview') preview: string,
    @Res() res: Response,
  ) {
    const pdf = await this.service.generarBajoStock(ubicacion);
    this.responder(res, pdf, 'bajo-stock', preview === 'true');
  }

  @Get('movimientos')
  async movimientos(
    @Query('ubicacion') ubicacion = 'ambos',
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
    @Query('preview') preview: string,
    @Res() res: Response,
  ) {
    const pdf = await this.service.generarMovimientos(ubicacion, desde, hasta);
    this.responder(res, pdf, 'movimientos', preview === 'true');
  }

  private responder(res: Response, pdf: Buffer, nombre: string, preview: boolean) {
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': preview
        ? 'inline; filename="reporte.pdf"'
        : `attachment; filename="${nombre}-${Date.now()}.pdf"`,
      'Content-Length': pdf.length.toString(),
    });
    res.end(pdf);
  }
}