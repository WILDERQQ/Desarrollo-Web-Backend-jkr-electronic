import { Controller, Get, NotFoundException } from '@nestjs/common';
import { AppService } from './app.service';
import { hostname } from 'os';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  health() {
    return { status: 'ok', pod: hostname() };
  }

  @Get('crash')
  crash() {
    if (process.env.DEMO !== 'true') throw new NotFoundException();
    setTimeout(() => process.exit(1), 100);
    return { message: `Apagando ${hostname()}` };
  }
}
