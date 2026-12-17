import { Injectable, UnauthorizedException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../usuarios/usuario.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuditoriaService } from '../auditoria/auditoria.service';

import { randomBytes } from 'crypto';
import { NotFoundException } from '@nestjs/common';

import { MailService } from '../mail/mail.service';

const INTENTOS_MAXIMOS = 3;
const BLOQUEO_MINUTOS = 1; 

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private usuariosRepo: Repository<Usuario>,
    private jwtService: JwtService,
    private auditoriaService: AuditoriaService,
    private mailService: MailService,
  ) {}

  // ============ REGISTRO ============
  async register(dto: RegisterDto) {
    // Verificar email único
    const existe = await this.usuariosRepo.findOne({ where: { email: dto.email } });
    if (existe) {
      throw new BadRequestException('Ya existe un usuario con ese correo');
    }

    // Encriptar contraseña con bcrypt
    const hash = await bcrypt.hash(dto.password, 10);

    const usuario = this.usuariosRepo.create({
      nombre: dto.nombre,
      email: dto.email,
      password: hash,
      rol: dto.rol,
      estado: 'Activo',
    });

    await this.usuariosRepo.save(usuario);
    return { mensaje: 'Usuario registrado exitosamente', id: usuario.id };
  }

  // ============ LOGIN ============
  async login(dto: LoginDto, ip?: string, browser?: string) {
    const usuario = await this.usuariosRepo.findOne({ where: { email: dto.email } });

    if (!usuario) {
      await this.auditoriaService.registrar({
        usuarioNombre: dto.email,
        evento: 'LOGIN_FALLIDO',
        ip,
        browser,
      });
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    if (usuario.estado === 'Inactivo') {
      throw new ForbiddenException('Usuario inactivo');
    }

    // Verificar bloqueo por intentos
    if (usuario.bloqueadoHasta && new Date() < usuario.bloqueadoHasta) {
      const restante = Math.ceil((usuario.bloqueadoHasta.getTime() - Date.now()) / 60000);
      throw new ForbiddenException(`Cuenta bloqueada. Intenta en ${restante} minuto(s)`);
    }

    // Verificar contraseña
    const valido = await bcrypt.compare(dto.password, usuario.password);

    if (!valido) {
      // Incrementar intentos fallidos
      usuario.intentosFallidos += 1;

      if (usuario.intentosFallidos >= INTENTOS_MAXIMOS) {
        usuario.bloqueadoHasta = new Date(Date.now() + BLOQUEO_MINUTOS * 60000);
        usuario.intentosFallidos = 0;
        await this.usuariosRepo.save(usuario);
        await this.auditoriaService.registrar({
          usuarioId: usuario.id,
          usuarioNombre: usuario.nombre,
          evento: 'BLOQUEO',
          ip,
          browser,
        });
        throw new ForbiddenException(`Cuenta bloqueada por ${BLOQUEO_MINUTOS} minuto(s)`);
      }

      await this.usuariosRepo.save(usuario);
      await this.auditoriaService.registrar({
        usuarioId: usuario.id,
        usuarioNombre: usuario.nombre,
        evento: 'LOGIN_FALLIDO',
        ip,
        browser,
      });
      throw new UnauthorizedException(`Credenciales incorrectas. Intento ${usuario.intentosFallidos} de ${INTENTOS_MAXIMOS}`);
    }

    // Login exitoso: resetear intentos y bloqueo
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    await this.usuariosRepo.save(usuario);

    // Registrar INGRESO
    await this.auditoriaService.registrar({
      usuarioId: usuario.id,
      usuarioNombre: usuario.nombre,
      evento: 'INGRESO',
      ip,
      browser,
    });

    // Generar JWT
    const payload = { sub: usuario.id, email: usuario.email, rol: usuario.rol };
    const token = this.jwtService.sign(payload);

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }

  // logout
  async logout(usuarioId: number, ip?: string, browser?: string) {
    const usuario = await this.usuariosRepo.findOne({ where: { id: usuarioId } });
    if (usuario) {
      await this.auditoriaService.registrar({
        usuarioId: usuario.id,
        usuarioNombre: usuario.nombre,
        evento: 'SALIDA',
        ip,
        browser,
      });
    }
    return { mensaje: 'Sesión cerrada' };
  }

  async solicitarRecuperacion(email: string) {
    const usuario = await this.usuariosRepo.findOne({ where: { email } });
    if (!usuario) {
      throw new NotFoundException('No existe un usuario con ese correo');
    }

    // Generar código aleatorio de 6 caracteres (A-Z y 0-9)
    const codigo = randomBytes(3).toString('hex').toUpperCase(); // ej: A3F9B2

    usuario.resetToken = codigo;
    usuario.resetTokenExpira = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos
    await this.usuariosRepo.save(usuario);

    //Enviar correo con el código
    await this.mailService.enviarCodigoRecuperacion(email, codigo);

    return { mensaje: 'Se ha enviado un correo con el código de recuperación' };
  }

  async resetPassword(dto: { email: string; codigo: string; nuevaPassword: string }) {
    const usuario = await this.usuariosRepo.findOne({ where: { email: dto.email } });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!usuario.resetToken || usuario.resetToken !== dto.codigo.toUpperCase()) {
      throw new BadRequestException('Código incorrecto');
    }

    if (!usuario.resetTokenExpira || new Date() > usuario.resetTokenExpira) {
      throw new BadRequestException('Código expirado. Solicita uno nuevo');
    }

    // Encriptar nueva contraseña
    usuario.password = await bcrypt.hash(dto.nuevaPassword, 10);
    usuario.resetToken = null;
    usuario.resetTokenExpira = null;
    await this.usuariosRepo.save(usuario);

    return { mensaje: 'Contraseña actualizada correctamente' };
  }
}