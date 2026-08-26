import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Device, DeviceStatus } from './entity/device.entity';
import {
  WebSocketClient,
  WebSocketRequest,
} from '../common/client/device-websocket.client';
import { NodeJsonDBService } from 'src/common/db/node-json-db/node-json-db.service';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import { JobService } from 'src/job/job.service';

@Injectable()
export class DeviceService {
  private readonly deviceLock = new Set<string>();

  constructor(
    private readonly dbService: NodeJsonDBService,
    private readonly webSocketClient: WebSocketClient,
    private readonly jobService: JobService,
  ) {}
  async getDevices(): Promise<Device[]> {
    return await this.dbService.getDevices();
  }

  async createDeviceJob(deviceId: string, command: string) {
    /**
     * 한 디바이스에서 동시에 하나의 작업만 실행 체크
     */
    if (this.deviceLock.has(deviceId)) {
      throw new HttpException(
        ERROR_MESSAGE.DEVICE_JOB_IN_PROGRESS,
        HttpStatus.CONFLICT,
      );
    }

    this.deviceLock.add(deviceId);
    try {
      const device = await this.dbService.getDeviceById(deviceId);
      if (!device) {
        throw new HttpException(
          ERROR_MESSAGE.DEVICE_NOT_FOUND,
          HttpStatus.NOT_FOUND,
        );
      }
      if (device.deviceStatus !== DeviceStatus.ONLINE) {
        throw new HttpException(
          ERROR_MESSAGE.DEVICE_NOT_ONLINE(device.deviceStatus),
          HttpStatus.CONFLICT,
        );
      }

      /**
       * 잡 생성
       */
      const job = this.jobService.createJob(deviceId, command);
      await this.dbService.addJob(job);
      /**
       * 디바이스 상태 변경
       */
      try {
        await this.dbService.updateDeviceStatus(deviceId, DeviceStatus.BUSY);
      } catch {
        await this.jobService.deleteJob(job.jobId);
        throw new HttpException(
          ERROR_MESSAGE.DEVICE_JOB_CREATION_FAILED,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      try {
        /**
         * 모바일 디바이스에 작업 요청
         */
        const sendRequest: WebSocketRequest = {
          jobId: job.jobId,
          deviceId: deviceId,
          command: command,
        };
        const socketResponse = await this.webSocketClient.send(sendRequest);

        /**
         * Job 상태 변경
         */
        await this.jobService.completeJob(job.jobId);

        return socketResponse;
      } catch (error) {
        await this.jobService.failJob(job.jobId);
        throw error;
      } finally {
        await this.dbService.updateDeviceStatus(deviceId, DeviceStatus.ONLINE);
      }
    } finally {
      this.deviceLock.delete(deviceId);
    }
  }
}
