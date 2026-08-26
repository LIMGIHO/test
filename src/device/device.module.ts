import { Module } from '@nestjs/common';
import { DeviceService } from './device.service';
import { DeviceController } from './device.controller';
import { DeviceWebSocketClient } from '../common/client/device-websocket.client';
import { CommonModule } from 'src/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [DeviceController],
  providers: [DeviceService],
})
export class DeviceModule {}
