import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { AllExceptionsFilter } from './common/filters/all-exception.filter';
import { MockWebSocketServer } from '../mock-server/websocket.server';
import { loadEnvFile } from 'node:process';
import { MockServerModule } from 'mock-server/mock-server.module';
import { WebSocketServerService } from 'mock-server/websocket.server.service';
import { NodeJsonDB } from 'mock-server/node-json-db';
import { DevicesHandler } from 'mock-server/handlers/device.handler';
import { JobHandler } from 'mock-server/handlers/job.handler';

loadEnvFile();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new AllExceptionsFilter(app.get(LoggerService)));

  const db = new NodeJsonDB();
  const serverService = new WebSocketServerService(db);
  const deviceHandler = new DevicesHandler(serverService);
  const jobHandler = new JobHandler(serverService);
  const mockServer = new MockWebSocketServer(deviceHandler, jobHandler);
  mockServer.start();

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
