import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('logs_acceso')
export class LogAcceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  usuarioId: number;

  @Column({ length: 100 })
  usuarioNombre: string;

  @Column({ length: 50 })
  evento: string;

  @Column({ length: 50, nullable: true })
  ip: string;

  @Column({ length: 200, nullable: true })
  browser: string;

  @CreateDateColumn()
  fecha: Date;
}