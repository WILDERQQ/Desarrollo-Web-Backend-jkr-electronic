import { IsEmail, IsString, MinLength, IsIn, IsOptional } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @MinLength(3)
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;

  @IsIn(['Administrador', 'Vendedor'])
  rol: string;
}