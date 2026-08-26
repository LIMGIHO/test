import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DeviceService } from './device.service';
import { Device } from './entity/device.entity';
import { Job } from 'src/job/entity/job.entity';
import { WebSocketResponse } from 'src/common/client/device-websocket.client';

@Controller('/devices')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Get()
  async getDevices(): Promise<Device[]> {
    return await this.deviceService.getDevices();
  }

  @Post('/:deviceId/job')
  async createDeviceJob(
    @Param('deviceId') deviceId: string,
    @Body() command: string,
  ): Promise<WebSocketResponse> {
    return await this.deviceService.createDeviceJob(deviceId, command);
  }
}
