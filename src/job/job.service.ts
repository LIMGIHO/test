import { Injectable } from '@nestjs/common';
import { DeviceWebSocketClient } from 'src/common/client/device-websocket.client';
import { Job } from './entity/job.entity';

@Injectable()
export class JobService {
  constructor(
    private readonly deviceWebsocketClient: DeviceWebSocketClient
  ) {}

  getJobById(jobId: string): Promise<Job> {
    return this.deviceWebsocketClient.getJobById(jobId);
  }
}
