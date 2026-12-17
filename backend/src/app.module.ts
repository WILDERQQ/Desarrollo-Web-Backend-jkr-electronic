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
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AgenteModule } from './agente/agente.module';

@Module({
  imports: [
    // 1. ConfigModule PRIMERO y global
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 2. TypeOrmModule usa ConfigService inyectado
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');

        // DATABASE_URL (Render/Neon), úsare luego Neon por que REnder solo dura 30 dias 
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            ssl: { rejectUnauthorized: false }, // Requerido por Render
            autoLoadEntities: true,
            synchronize: true,
          };
        }

        // Si NO existe (local)
        return {
          type: 'postgres',
          host: config.get<string>('DB_HOST') ?? 'localhost',
          port: parseInt(config.get<string>('DB_PORT') ?? '5432', 10),
          username: config.get<string>('DB_USERNAME') ?? 'postgres',
          password: config.get<string>('DB_PASSWORD') ?? 'postgres',
          database: config.get<string>('DB_NAME') ?? 'jkr_inventory',
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),

    CaptchaModule,
    AuthModule,
    AuditoriaModule, // Para auditoría
    ProductosModule,
    MovimientosModule,
    ReportesModule, // Para reportes
    UsuariosModule,
    CajasModule,
    AgenteModule,
  ],

  controllers: [AppController],
  providers: [AppService],

})
export class AppModule {}