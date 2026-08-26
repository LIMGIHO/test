import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DeviceService } from './device.service';
import { Device } from './entity/device.entity';
import { WebSocketResponse } from 'src/common/client/device-websocket.client';
import { IsNotEmpty, IsString } from 'class-validator';

class CreateDeviceJobRequest {
  @IsString()
  @IsNotEmpty()
  command!: string;
}

@Controller('/devices')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Get()
  async getDevices(): Promise<Device[]> {
    return await this.deviceService.getDevices();
  }

  @Post('/:deviceId/jobs')
  async createDeviceJob(
    @Param('deviceId') deviceId: string,
    @Body() body: CreateDeviceJobRequest,
  ): Promise<WebSocketResponse> {
    return await this.deviceService.createDeviceJob(deviceId, body.command);
  }
}
