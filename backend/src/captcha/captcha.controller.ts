import { Controller, Get, Post, Body } from '@nestjs/common';
import { CaptchaService } from './captcha.service';

@Controller('captcha')
export class CaptchaController {
  constructor(private readonly captchaService: CaptchaService) {}

  @Get()
  getCaptcha() {
    const { id, image } = this.captchaService.create();
    // Devolvemos el ID y la imagen SVG (como string)
    return { id, image };
  }

  @Post('verify')
  verify(@Body() body: { id: string; text: string }) {
    const isValid = this.captchaService.verify(body.id, body.text);
    return { valid: isValid };
  }
}