import { Module } from '@nestjs/common';
import { LoggerService } from './logger/logger.service';
import { DeviceWebSocketClient } from './client/device-websocket.client';
import { NodeJsonDBService } from './db/node-json-db/node-json-db.service';

@Module({
  imports: [],
  providers: [LoggerService, DeviceWebSocketClient, NodeJsonDBService],
  exports: [LoggerService, DeviceWebSocketClient, NodeJsonDBService],
})
export class CommonModule {}
