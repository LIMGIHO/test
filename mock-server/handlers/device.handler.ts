import { WebSocketServerService } from 'mock-server/websocket.server.service';
import { WebSocketRequest } from 'src/common/client/device-websocket.client';
import {
  ERROR_MESSAGE,
  SUCCESS_MESSAGE,
} from 'src/common/constants/message.constant';
import { DeviceStatus } from 'src/device/entity/device.entity';
import { Job, JobStatus } from 'src/job/entity/job.entity';
import WebSocket from 'ws';

export class DevicesHandler {
  constructor(private readonly serverService: WebSocketServerService) {}

  async getDevices(message: WebSocketRequest, ws: WebSocket): Promise<void> {
    const devices = await this.serverService.getDevicesList();
    ws.send(
      JSON.stringify({
        success: true,
        type: message.type,
        requestId: message.requestId,
        data: devices,
      }),
    );
  }

  async setDeviceJob(message: WebSocketRequest, ws: WebSocket): Promise<void> {
    if (!message.deviceId) {
      ws.send(
        JSON.stringify({
          success: false,
          type: message.type,
          requestId: message.requestId,
          message: ERROR_MESSAGE.DEVICEID_REQUIRED,
        }),
      );
      return;
    }

    const device = await this.serverService.getDevice(message.deviceId);

    if (!device) {
      ws.send(
        JSON.stringify({
          success: false,
          type: message.type,
          requestId: message.requestId,
          message: ERROR_MESSAGE.DEVICE_NOT_FOUND,
        }),
      );
      return;
    }

    if (device.deviceStatus !== DeviceStatus.ONLINE) {
      ws.send(
        JSON.stringify({
          success: false,
          type: message.type,
          requestId: message.requestId,
          message: ERROR_MESSAGE.DEVICE_NOT_ONLINE(device.deviceStatus),
        }),
      );
      return;
    }

    await this.serverService.createDeviceJob(
      message.deviceId,
      DeviceStatus.BUSY,
    );
    const job = new Job(
      crypto.randomUUID(),
      message.deviceId,
      JobStatus.RUNNING,
      message?.job?.command + '',
      new Date().toISOString(),
      '',
      '',
    );
    await this.serverService.createJob(job);

    ws.send(
      JSON.stringify({
        success: true,
        type: message.type,
        requestId: message.requestId,
        data: {
          device,
          jobId: job.jobId,
          success: true,
        },
        message: SUCCESS_MESSAGE.JOB_SET_SUCCESS,
      }),
    );
  }
}
