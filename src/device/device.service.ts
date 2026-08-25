import { Injectable } from '@nestjs/common';
import { Device } from './entity/device.entity';
import { DeviceWebSocketClient } from './device-websocket.client';

@Injectable()
export class DeviceService {
  constructor(private readonly deviceWebsocketClient: DeviceWebSocketClient) {}
  async getDevices(): Promise<Device[]> {
    return await this.deviceWebsocketClient.getDevices();
  }
}
