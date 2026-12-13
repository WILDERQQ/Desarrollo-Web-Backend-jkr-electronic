import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Caja } from './caja.entity';

@Injectable()
export class CajasService {
  constructor(@InjectRepository(Caja) private repo: Repository<Caja>) {}

  async obtenerAbierta(vendedorId: number) {
    return this.repo.findOne({ where: { vendedorId, estado: 'ABIERTA' } });
  }

  async listar() {
    return this.repo.find({ order: { fechaApertura: 'DESC' } });
  }

  async abrir(dto: { vendedorId: number; vendedorNombre: string; saldoInicialEfectivo: number; saldoInicialQr: number; nota?: string }) {
    const abierta = await this.obtenerAbierta(dto.vendedorId);
    if (abierta) throw new BadRequestException('Ya tienes una caja abierta');
    const caja = this.repo.create({ ...dto, estado: 'ABIERTA' });
    return this.repo.save(caja);
  }

  async cerrar(id: number, dto: { efectivoContado: number; qrContado: number; nota?: string }) {
    const caja = await this.repo.findOne({ where: { id, estado: 'ABIERTA' } });
    if (!caja) throw new NotFoundException('Caja no encontrada o ya cerrada');

    const esperadoEfectivo = Number(caja.saldoInicialEfectivo) + Number(caja.ventasEfectivo);
    const esperadoQr = Number(caja.saldoInicialQr) + Number(caja.ventasQr);

    caja.efectivoContado = dto.efectivoContado;
    caja.qrContado = dto.qrContado;
    caja.diferenciaEfectivo = dto.efectivoContado - esperadoEfectivo;
    caja.diferenciaQr = dto.qrContado - esperadoQr;
    caja.estado = 'CERRADA';
    caja.fechaCierre = new Date();
    caja.notaCierre = dto.nota || null;
    return this.repo.save(caja);
  }

  async actualizarVentas(vendedorId: number, metodoPago: string, monto: number) {
    const caja = await this.obtenerAbierta(vendedorId);
    if (!caja) return; // Sin caja, no actualiza
    if (metodoPago === 'EFECTIVO') caja.ventasEfectivo = Number(caja.ventasEfectivo) + monto;
    else caja.ventasQr = Number(caja.ventasQr) + monto;
    return this.repo.save(caja);
  }

  async registrarMovimiento(cajaId: number, dto: { tipo: string; monto: number; motivo: string; nota?: string; adminNombre: string }) {
    const caja = await this.repo.findOne({ where: { id: cajaId, estado: 'ABIERTA' } });
    if (!caja) throw new NotFoundException('Caja no encontrada o cerrada');

    // (Si tienes una tabla movimientos_caja, aquí se guardaría)
    // Por ahora, solo ajustamos los saldos de la caja:
    if (dto.tipo === 'INGRESO') {
      caja.saldoInicialEfectivo = Number(caja.saldoInicialEfectivo) + Number(dto.monto);
    } else {
      caja.saldoInicialEfectivo = Number(caja.saldoInicialEfectivo) - Number(dto.monto);
    }
    return this.repo.save(caja);
  }

}