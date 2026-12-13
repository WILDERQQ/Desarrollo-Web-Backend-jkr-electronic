import { Injectable } from '@nestjs/common';
import * as svgCaptcha from 'svg-captcha';
import { randomUUID } from 'crypto';

@Injectable()
export class CaptchaService {
  private store = new Map<string, { text: string; expiresAt: number }>();

  create() {
    const captcha = svgCaptcha.create({
      size: 5,
      noise: 2,
      color: true,
    });

    const id = randomUUID();
    this.store.set(id, {
      text: captcha.text.toLowerCase(),
      expiresAt: Date.now() + 300000, // 5 minutos
    });

    const svgBase64 = Buffer.from(captcha.data).toString('base64');
    const dataUrl = `data:image/svg+xml;base64,${svgBase64}`;

    return { id, image: dataUrl };
  }

  // Verifica sin consumir el token
  verify(id: string, userInput: string): boolean {
    const record = this.store.get(id);
    if (!record) return false;
    if (Date.now() > record.expiresAt) {
      this.store.delete(id);
      return false;
    }
    return record.text === userInput.toLowerCase().trim();
  }

  // Consumir el token (solo cuando el login es exitoso)
  consumir(id: string) {
    this.store.delete(id);
  }
}