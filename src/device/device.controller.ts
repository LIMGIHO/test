import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DeviceService } from './device.service';
import type { JobRequest } from './device.service';
import { Device } from './entity/device.entity';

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
    @Body() job: JobRequest,
  ): Promise<Device> {
    return await this.deviceService.createDeviceJob(deviceId, job);
  }
}
