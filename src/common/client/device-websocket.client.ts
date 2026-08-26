import { ERROR_MESSAGE } from 'src/common/constants/error-message.constant';
import { Device } from '../../device/entity/device.entity';
import WebSocket from 'ws';
import { JobRequest } from '../../device/device.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Job } from 'src/job/entity/job.entity';

export interface DeviceClient {
  getDevices(): Promise<Device[]>;
}

interface DeviceWebSocketRequest {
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
  WebSocketResponse<Device[]>
  | WebSocketResponse<void>;

type DevicesCache = {
  devices: Device[];
  expiredAt: Date;
};

/**
 * 외부 Device WebSocket 서버와 통신한다.
 */
export class DeviceWebSocketClient implements DeviceClient {
  private ws: WebSocket;
  private connected: Promise<void>;
  private requestQueue = new Map<string, { resolve: (value: DeviceWebSocketResponse) => void; reject: (error: Error) => void }>();
  
  constructor() {
    const url = process.env.DEVICE_WEBSOCKET_URL;
    if (!url) {
      throw new Error(ERROR_MESSAGE.DEVICE_WEBSOCKET_URL_NOT_DEFINED);
    }
    this.ws = new WebSocket(url);

    this.connected = new Promise((resolve, reject) => {
      this.ws.once('open', () => resolve());
      this.ws.once('error', (error) => reject(error));
    });

    this.ws.on('message', (data) => {
      const { success, type, requestId, data: responseData, message } = JSON.parse(data.toString()) as WebSocketResponse<any>;
      const que = this.requestQueue.get(requestId);

      console.log("====", que, type, requestId, responseData, message);
      if (!que) {
        console.log("===")
        return new Error(`Unhandled message type: ${type}`);
      }

      if (type === 'GET_DEVICES') {
        this.getDevicesRequest = undefined;
      }
      
      this.requestQueue.delete(requestId);
      if (!success) {
        // return que.reject(new Error(message));
        que.reject(
          new HttpException(
            {
              success: false,
              message,
              requestId,
              },
              HttpStatus.INTERNAL_SERVER_ERROR
          )
        );
        return;
      }

      return que.resolve(responseData);

    });
  }

  private send<T>(request: DeviceWebSocketRequest): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const { requestId } = request;

      if (!requestId) {
        reject(new Error('Request ID is required'));
        return;
      }

      this.requestQueue.set(requestId!, { 
        resolve: (value) => resolve(value as T),
        reject
      });

      try {
        this.ws.send(JSON.stringify(request));
      } catch (error) {
        this.requestQueue.delete(requestId);
        reject(error as Error);
      }
    });
  }

  private getDevicesRequest?: {
    promise: Promise<Device[]>;
    resolve: ((value: Device[]) => void);
    reject: ((error: Error) => void);
  }

  async getDevices(): Promise<Device[]> {
    await this.connected;

    /**
     * 이미 처리중인 요청이 있다면 그 요청의 Promise를 반환한다.
     */
    if (this.getDevicesRequest) {
      return this.getDevicesRequest.promise;
    }

    let resolve: (value: Device[]) => void;
    let reject: (error: Error) => void;

    const promise = new Promise<Device[]>((res, rej) => {
      resolve = res;
      reject = rej;
    });

    this.getDevicesRequest = { promise, resolve: resolve!, reject: reject! };

    const type = 'GET_DEVICES';
    const requestId = crypto.randomUUID();
    const request: DeviceWebSocketRequest = {
      type,
      requestId
    };
    
    this.send<Device[]>(request);
    return promise;
  }

  createDeviceJob(deviceId: string, job: JobRequest): Promise<Device> {
    const type = 'SET_DEVICE_JOB';
    const requestId = crypto.randomUUID();

    const request: DeviceWebSocketRequest = {
      type,
      requestId,
      deviceId,
      job
    };

    return this.send<Device>(request);
    
  }

  getJobById(jobId: string): Promise<Job> {
    const type = 'GET_JOB';
    const requestId = crypto.randomUUID();
    const request: DeviceWebSocketRequest = {
      type,
      requestId,
      jobId
    };

    return this.send<Job>(request);
  }
}
