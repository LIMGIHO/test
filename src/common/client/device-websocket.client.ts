import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import { Device } from '../../device/entity/device.entity';
import WebSocket from 'ws';
import { JobRequest } from '../../device/device.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Job } from 'src/job/entity/job.entity';
import { MESSAGE_TYPE } from '../constants/types';

export interface DeviceClient {
  getDevices(): Promise<Device[]>;
}

export interface WebSocketRequest {
  type: string;
  requestId?: string;
  deviceId?: string;
  job?: JobRequest;
  jobId?: string;
}

interface WebSocketResponse<T> {
  success: boolean;
  type: string;
  requestId: string;
  message: string;
  data: T;
}

type DeviceWebSocketResponse =
  | WebSocketResponse<Device[]>
  | WebSocketResponse<void>;

type DevicesCache = {
  devices: Device[];
  expiredAt: Date;
};

/**
 * 외부 Device WebSocket 서버와 통신한다.
 */
export class DeviceWebSocketClient implements DeviceClient {
  private ws?: WebSocket;
  private connected: Promise<void>;
  private requestQueue = new Map<
    string,
    {
      resolve: (value: DeviceWebSocketResponse) => void;
      reject: (error: Error) => void;
    }
  >();

  constructor() {
    this.connected = this.initialize();
  }

  private async initialize(): Promise<void> {
    await this.connect();
    if (!this.ws) {
      throw new Error('WebSocket connection failed');
    }

    await this.registerListeners(this.ws);
  }

  private async connect(retry = 0): Promise<void> {
    const url = process.env.DEVICE_WEBSOCKET_URL;

    if (!url) {
      throw new Error(ERROR_MESSAGE.DEVICE_WEBSOCKET_URL_NOT_DEFINED);
    }

    try {
      await new Promise<void>((resolve, reject) => {
        this.ws = new WebSocket(url, { handshakeTimeout: 3000 });
        this.ws.once('open', () => resolve());
        this.ws.once('error', (error) => reject(error));
      });
    } catch (error) {
      if (retry >= 3) {
        throw error;
      }

      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      return this.connect(retry + 1);
    }
  }

  private async registerListeners(ws: WebSocket): Promise<void> {
    ws.on('message', (data) => {
      const {
        success,
        type,
        requestId,
        data: responseData,
        message,
      } = JSON.parse(data.toString()) as WebSocketResponse<any>;

      const que = this.requestQueue.get(requestId);

      if (!que) {
        return;
      }

      this.requestQueue.delete(requestId);

      if (!success) {
        que.reject(
          new HttpException(
            {
              success: false,
              message,
              requestId,
            },
            HttpStatus.INTERNAL_SERVER_ERROR,
          ),
        );
        return;
      }

      que.resolve(responseData);
    });
  }

  private async send<T>(request: WebSocketRequest): Promise<T> {
    try {
      await this.connected;
    } catch {
      throw new HttpException(
        ERROR_MESSAGE.WEBSOCKET_CONNECTION_FAILED,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new HttpException(
        ERROR_MESSAGE.WEBSOCKET_CONNECTION_FAILED,
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const ws = this.ws;

    return new Promise<T>((resolve, reject) => {
      const { requestId } = request;

      if (!requestId) {
        reject(new Error(ERROR_MESSAGE.REQUESTID_REQUIRED));
        return;
      }

      const timeout = setTimeout(() => {
        this.requestQueue.delete(requestId);
        reject(
          new HttpException(
            ERROR_MESSAGE.WEBSOCKET_TIMEOUT,
            HttpStatus.GATEWAY_TIMEOUT,
          ),
        );
      }, 3000);

      this.requestQueue.set(requestId!, {
        resolve: (value) => {
          clearTimeout(timeout);
          resolve(value as T);
        },
        reject: (error) => {
          clearTimeout(timeout);
          reject(error);
        },
      });

      ws.send(JSON.stringify(request));
    });
  }

  private getDevicesRequest?: Promise<Device[]>;

  async getDevices(): Promise<Device[]> {
    /**
     * 이미 처리중인 요청이 있다면 그 요청의 Promise를 반환한다.
     */
    if (this.getDevicesRequest) {
      return this.getDevicesRequest;
    }

    const type = MESSAGE_TYPE.GET_DEVICES;
    const requestId = crypto.randomUUID();
    const request: WebSocketRequest = {
      type,
      requestId,
    };
    this.getDevicesRequest = this.send<Device[]>(request);

    try {
      return await this.getDevicesRequest;
    } finally {
      this.getDevicesRequest = undefined;
    }
  }

  createDeviceJob(deviceId: string, job: JobRequest): Promise<Device> {
    const type = MESSAGE_TYPE.SET_DEVICE_JOB;
    const requestId = crypto.randomUUID();

    const request: WebSocketRequest = {
      type,
      requestId,
      deviceId,
      job,
    };

    return this.send<Device>(request);
  }

  getJobById(jobId: string): Promise<Job> {
    const type = MESSAGE_TYPE.GET_JOB;
    const requestId = crypto.randomUUID();
    const request: WebSocketRequest = {
      type,
      requestId,
      jobId,
    };

    return this.send<Job>(request);
  }
}
