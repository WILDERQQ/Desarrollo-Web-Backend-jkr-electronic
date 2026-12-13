// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaptchaModule } from './captcha/captcha.module';
import { AuthModule } from './auth/auth.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { ProductosModule } from './productos/productos.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { ReportesModule } from './reportes/reportes.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CajasModule } from './cajas/cajas.module';

@Module({
  imports: [
    // 1. ConfigModule PRIMERO y global
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 2. TypeOrmModule usa ConfigService inyectado
    TypeOrmModule.forRootAsync({
      inject: [ConfigService], // arreglo, no valor suelto
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') ?? '5432', 10),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true, // Solo desarrollo
      }),
    }),

    CaptchaModule,
    AuthModule,
    AuditoriaModule, // Para auditoría
    ProductosModule,
    MovimientosModule,
    ReportesModule, // Para reportes
    UsuariosModule,
    CajasModule,
  ],
})
export class AppModule {}