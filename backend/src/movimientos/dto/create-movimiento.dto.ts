import { IsString, IsInt, IsNumber, IsOptional, IsIn, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMovimientoDto {
  @IsIn(['ENTRADA', 'SALIDA'])
  tipo: string;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  productoId: number;

  @IsInt()
  @Min(1)
  @Type(() => Number)
  cantidad: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  precio: number;

  @IsString()
  motivo: string;

  @IsOptional()
  @IsIn(['Tienda', 'Almacén'])
  ubicacion?: string;

  @IsOptional()
  @IsString()
  grupoVenta?: string;
}