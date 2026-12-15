import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ unique: true, length: 100 })
  email: string;

  @Column()
  password: string;

  @Column({ default: 'Vendedor' })
  rol: string;

  @Column({ default: 'Activo' })
  estado: string;

  @Column({ default: 0 })
  intentosFallidos: number;

  @Column({ type: 'timestamp', nullable: true })
  bloqueadoHasta: Date | null;

  
  @Column({ type: 'varchar', length: 10, nullable: true })
  resetToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpira: Date | null;

  @CreateDateColumn()
  fechaCreacion: Date;

}