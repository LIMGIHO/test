import { Module } from '@nestjs/common';
import { LoggerService } from './logger/logger.service';
import { DeviceWebSocketClient } from './client/device-websocket.client';

@Module({
  imports: [],
  providers: [LoggerService, DeviceWebSocketClient],
  exports: [LoggerService, DeviceWebSocketClient],
})
export class CommonModule {}
