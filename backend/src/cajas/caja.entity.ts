import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('cajas')
export class Caja {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  vendedorId: number;

  @Column({ length: 100 })
  vendedorNombre: string;

  @Column({ length: 20, default: 'ABIERTA' })
  estado: string; // 'ABIERTA' | 'CERRADA'

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  saldoInicialEfectivo: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  saldoInicialQr: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  ventasEfectivo: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  ventasQr: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  efectivoContado: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  qrContado: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  diferenciaEfectivo: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  diferenciaQr: number | null;

  @Column({ type: 'text', nullable: true })
  notaApertura: string | null;

  @Column({ type: 'text', nullable: true })
  notaCierre: string | null;

  @CreateDateColumn()
  fechaApertura: Date;

  @Column({ type: 'timestamp', nullable: true })
  fechaCierre: Date | null;
}