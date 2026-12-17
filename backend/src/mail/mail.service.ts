import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async enviarCodigoRecuperacion(email: string, codigo: string) {
    const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

    const { error } = await this.resend.emails.send({
      from,
      to: email,
      subject: 'Código de recuperación - JKR Electronic',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #1E40AF;">JKR Electronic</h2>
          <p>Hola,</p>
          <p>Recibimos una solicitud para recuperar tu contraseña. Tu código de verificación es:</p>
          <div style="background: #F1F5F9; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1E40AF; border-radius: 8px; margin: 20px 0;">
            ${codigo}
          </div>
          <p>Este código es válido por 15 minutos. Si no solicitaste este cambio, ignora este correo.</p>
          <p style="color: #6B7280; font-size: 12px; margin-top: 40px;">
            JKR Electronic — Sistema de Gestión de Inventario
          </p>
        </div>
      `,
    });

    if (error) {
      throw new Error(`Error al enviar correo: ${error.message}`);
    }

    return { mensaje: 'Correo enviado' };
  }

  async enviarCorreo(to: string, subject: string, html: string) {
    const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    const { error } = await this.resend.emails.send({ from, to, subject, html });
    if (error) throw new Error(`Error al enviar correo: ${error.message}`);
    return { mensaje: 'Correo enviado' };
  }
}