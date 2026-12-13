import { IsString, IsInt, IsNumber, IsOptional, IsIn, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductoDto {
  @IsString()
  @MinLength(2)
  codigo: string;

  @IsString()
  @MinLength(3)
  nombre: string;

  @IsString()
  @MinLength(3)
  categoria: string;

  @IsIn(['Tienda', 'Almacén'])
  ubicacion: string;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  stock: number;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  stockMinimo: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  precio: number;

  @IsOptional()
  @IsString()
  imagen?: string;
}