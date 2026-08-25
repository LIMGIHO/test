import { Controller, Get } from '@nestjs/common';
import { DeviceService } from './device.service';
import { Device } from './entity/device.entity';

@Controller()
export class AppController {
  constructor(private readonly deviceService: DeviceService) {}

  @Get()
  async getDevices(): Promise<Device[]> {
    return await this.deviceService.getDevices();
  }
}
