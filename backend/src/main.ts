import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }));
  app.enableCors({ 
    origin: [
      'http://localhost:5173',
      'https://jkr-electronic-ttau.vercel.app'
    ], credentials: true, allowedHeaders: 'Content-Type, Authorization', });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('JKR Electronic API')
    .setDescription('API del sistema de inventario JKR Electronic')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3001);
  
  app.setGlobalPrefix('api');
}
void bootstrap();
