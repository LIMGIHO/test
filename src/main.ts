import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { AllExceptionsFilter } from './common/filters/all-exception.filter';
import { MockWebSocketServer } from '../mock-server/websocket.server';
import { loadEnvFile } from 'node:process';

loadEnvFile();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new AllExceptionsFilter(app.get(LoggerService)));

  const mockServer = new MockWebSocketServer();
  mockServer.start();

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
