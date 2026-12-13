import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LogAcceso } from './auditoria.entity';

@Injectable()
export class AuditoriaService {
  constructor(
    @InjectRepository(LogAcceso)
    private logsRepo: Repository<LogAcceso>,
  ) {}

  async registrar(datos: {
    usuarioId?: number;
    usuarioNombre: string;
    evento: string;
    ip?: string;
    browser?: string;
  }) {
    const log = this.logsRepo.create(datos);
    return this.logsRepo.save(log);
  }

  async listar(limit = 50) {
    return this.logsRepo.find({
      order: { fecha: 'DESC' },
      take: limit,
    });
  }
}