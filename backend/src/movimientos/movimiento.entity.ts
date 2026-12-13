import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Producto } from '../productos/producto.entity';
import { Usuario } from '../usuarios/usuario.entity';

const decimalTransformer = {
  to: (value: number) => value,
  from: (value: string) => parseFloat(value),
};

@Entity('movimientos')
export class Movimiento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 10 })
  tipo: string;

  @Column()
  productoId: number;

  @ManyToOne(() => Producto, { eager: true })
  @JoinColumn({ name: 'productoId' })
  producto: Producto;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  precio: number;

  @Column({ length: 50 })
  motivo: string;

  @Column({ length: 20, default: 'Tienda' })
  ubicacion: string;

  // 👇 Sin "| null", solo nullable: true
  @Column({ nullable: true })
  usuarioId: number;

  @ManyToOne(() => Usuario, { eager: true, nullable: true })
  @JoinColumn({ name: 'usuarioId' })
  usuario: Usuario;

  // 👇 Sin "| null", solo nullable: true y type explícito
  @Column({ type: 'varchar', length: 50, nullable: true })
  grupoVenta: string;

  @CreateDateColumn()
  fecha: Date;
}