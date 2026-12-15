import { Controller, Post, Body, Req, UseGuards, BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { CaptchaService } from '../captcha/captcha.service';
import { JwtAuthGuard } from './jwt-auth.guard';

import { RecuperarDto } from './dto/recuperar.dto';
import { ResetDto } from './dto/reset.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private captchaService: CaptchaService,
  ) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Body('captchaId') captchaId: string,
    @Body('captchaText') captchaText: string,
  ) {
    if (!this.captchaService.verify(captchaId, captchaText)) {
      throw new BadRequestException('CAPTCHA inválido o expirado. Intenta de nuevo.');
    }
    this.captchaService.consumir(captchaId);
    return this.authService.register(dto);
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Body('captchaId') captchaId: string,
    @Body('captchaText') captchaText: string,
    @Req() req: Request,
  ) {
    // Verificar CAPTCHA primero
    if (!this.captchaService.verify(captchaId, captchaText)) {
      throw new BadRequestException('CAPTCHA inválido o expirado. Intenta de nuevo.');
    }

    const ip = req.ip;
    const browser = req.headers['user-agent'];

    try {
      const resultado = await this.authService.login(dto, ip, browser);
      // Solo consumir el CAPTCHA si el login fue exitoso
      this.captchaService.consumir(captchaId);
      return resultado;
    } catch (error) {
      // ❌ Si el login falla, NO consumimos el CAPTCHA
      // para que el usuario pueda reintentar sin recargar la imagen
      throw error;
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Req() req: Request & { user: any }) {
    const ip = req.ip;
    const browser = req.headers['user-agent'];
    return this.authService.logout(req.user.id, ip, browser);
  }

  @Post('recuperar')
  async recuperar(@Body() dto: RecuperarDto) {
    return this.authService.solicitarRecuperacion(dto.email);
  }

  @Post('reset')
  async reset(@Body() dto: ResetDto) {
    return this.authService.resetPassword(dto);
  }
}