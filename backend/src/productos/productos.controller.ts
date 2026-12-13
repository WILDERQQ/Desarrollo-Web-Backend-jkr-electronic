import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param,
  Query, UseGuards, ParseIntPipe, Req,
} from '@nestjs/common';
import { ProductosService } from './productos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('productos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductosController {
  constructor(private productosService: ProductosService) {}

  @Get()
  listar(@Query('ubicacion') ubicacion?: string) {
    return this.productosService.listar(ubicacion);
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.obtener(id);
  }

  @Post()
  @Roles('Administrador')
  crear(@Body() dto: CreateProductoDto, @Req() req: any) {
    return this.productosService.crear(dto, req.user.id);
  }

  @Put(':id')
  @Roles('Administrador')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ) {
    return this.productosService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles('Administrador')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.eliminar(id);
  }

  @Patch(':id/aumentar-stock')
  @Roles('Administrador')
  aumentarStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad') cantidad: number,
    @Req() req: any,
  ) {
    return this.productosService.aumentarStock(id, cantidad, req.user.id);
  }

  @Patch(':id/descontar-stock')
  descontarStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad') cantidad: number,
  ) {
    return this.productosService.descontarStock(id, cantidad);
  }
}