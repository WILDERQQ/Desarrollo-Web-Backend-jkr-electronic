import { IsArray, ValidateNested, IsIn, IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

class ItemVentaDto {
  @IsNumber()
  productoId: number;

  @IsNumber()
  @Min(1)
  cantidad: number;
}

export class CreateVentaDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemVentaDto)
  items: ItemVentaDto[];

  @IsIn(['EFECTIVO', 'QR'])
  metodoPago: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  efectivoRecibido?: number;
}