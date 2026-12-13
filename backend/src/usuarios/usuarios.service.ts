import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private usuariosRepo: Repository<Usuario>,
  ) {}

  async listar() {
    // No devolver la contraseña
    return this.usuariosRepo.find({
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        estado: true,
        fechaCreacion: true,
        },
      order: { fechaCreacion: 'DESC' },
    });
  }

  async obtener(id: number) {
    const usuario = await this.usuariosRepo.findOne({
      where: { id },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        estado: true,
        fechaCreacion: true,
        },
    });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  async crear(dto: CreateUsuarioDto) {
    const existe = await this.usuariosRepo.findOne({ where: { email: dto.email } });
    if (existe) {
      throw new BadRequestException('Ya existe un usuario con ese correo');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    const usuario = this.usuariosRepo.create({
      ...dto,
      password: hash,
      estado: 'Activo',
    });

    await this.usuariosRepo.save(usuario);
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      estado: usuario.estado,
    };
  }

  async actualizar(id: number, dto: UpdateUsuarioDto) {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    // Si cambia el email, verificar que no exista otro
    if (dto.email && dto.email !== usuario.email) {
      const existe = await this.usuariosRepo.findOne({ where: { email: dto.email } });
      if (existe) {
        throw new BadRequestException('Ya existe otro usuario con ese correo');
      }
    }

    Object.assign(usuario, dto);
    await this.usuariosRepo.save(usuario);

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      estado: usuario.estado,
    };
  }

  // Eliminación lógica
  async eliminar(id: number) {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    usuario.estado = 'Inactivo';
    await this.usuariosRepo.save(usuario);
    return { mensaje: 'Usuario desactivado', id };
  }

  async reactivar(id: number) {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    usuario.estado = 'Activo';
    usuario.intentosFallidos = 0;
    usuario.bloqueadoHasta = null;
    await this.usuariosRepo.save(usuario);
    return { mensaje: 'Usuario reactivado', id };
  }
}