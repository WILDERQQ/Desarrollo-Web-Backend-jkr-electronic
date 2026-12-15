import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param,
  Query, UseGuards, ParseIntPipe, Req,
  UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductosService } from './productos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('productos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductosController {
  constructor(
    private productosService: ProductosService,
    private cloudinaryService: CloudinaryService,
  ) {}

  @Get()
  listar(@Query('ubicacion') ubicacion?: string) {
    return this.productosService.listar(ubicacion);
  }

  // 👇 upload ANTES de :id para evitar conflictos
  @Post('upload')
  @Roles('Administrador')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    const result = await this.cloudinaryService.uploadImage(file);
    return { url: result.secure_url };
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