import { Module } from '@nestjs/common';
import { LoggerService } from './logger/logger.service';
import { NodeJsonDBService } from './db/node-json-db/node-json-db.service';
import { WebSocketClient } from './client/device-websocket.client';

@Module({
  imports: [],
  providers: [LoggerService, NodeJsonDBService, WebSocketClient],
  exports: [LoggerService, NodeJsonDBService, WebSocketClient],
})
export class CommonModule {}
