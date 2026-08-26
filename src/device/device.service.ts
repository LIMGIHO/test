import { Injectable } from '@nestjs/common';
import { Device } from './entity/device.entity';
import { DeviceWebSocketClient } from '../common/client/device-websocket.client';

export interface JobRequest {
  command: string;
}

@Injectable()
export class DeviceService {
  constructor(private readonly deviceWebsocketClient: DeviceWebSocketClient) {}
  async getDevices(): Promise<Device[]> {
    return await this.deviceWebsocketClient.getDevices();
  }

  createDeviceJob(deviceId: string, job: JobRequest) {
    return this.deviceWebsocketClient.createDeviceJob(deviceId, job);
  }
}
