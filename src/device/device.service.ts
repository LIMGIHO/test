import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Device, DeviceStatus } from './entity/device.entity';
import {
  WebSocketClient,
  WebSocketRequest,
} from '../common/client/device-websocket.client';
import { NodeJsonDBService } from 'src/common/db/node-json-db/node-json-db.service';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import { JobService } from 'src/job/job.service';
import { Job, JobStatus } from 'src/job/entity/job.entity';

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
        ERROR_MESSAGE.DEVICE_NOT_ONLINE,
        HttpStatus.CONFLICT,
      );
    }
    this.deviceLock.add(deviceId);

    const jobId = this.jobService.createJobId();
    try {
      const device = await this.dbService.getDeviceById(deviceId);

      if (device?.deviceStatus !== DeviceStatus.ONLINE) {
        throw new HttpException(
          ERROR_MESSAGE.DEVICE_NOT_ONLINE,
          HttpStatus.CONFLICT,
        );
      }

      /**
       * 잡 생성
       */
      const job = new Job(
        jobId,
        deviceId,
        command,
        JobStatus.PENDING,
        new Date().toISOString(),
        new Date().toISOString(),
        '',
      );
      await this.dbService.addJob(job);

      /**
       * 디바이스 상태 변경
       */
      try {
        await this.dbService.updateDeviceStatus(deviceId, DeviceStatus.BUSY);
      } catch (error) {
        await this.dbService.deleteJob(job.jobId);
        throw new HttpException(
          ERROR_MESSAGE.DEVICE_JOB_CREATION_FAILED,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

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
       * 디바이스, Job DB 상태 변경
       */
      this.dbService.updateDeviceStatus(deviceId, DeviceStatus.ONLINE);
      this.dbService.updateJobStatus(jobId, JobStatus.COMPLETED);
      this.dbService.updateJobCompleteAt(jobId);

      return socketResponse;
    } catch (error) {
      this.dbService.updateDeviceStatus(deviceId, DeviceStatus.ONLINE);
      this.dbService.updateJobStatus(jobId, JobStatus.FAILED);
      throw error;
    } finally {
      this.deviceLock.delete(deviceId);
    }
  }
}
