import { IsEmail, IsString, MinLength } from 'class-validator';

export class ResetDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  codigo: string;

  @IsString()
  @MinLength(6)
  nuevaPassword: string;
}