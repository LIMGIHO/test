import { ERROR_MESSAGE } from 'src/common/constants/error-message.constant';
import { Device } from './entity/device.entity';
import WebSocket from 'ws';

export interface DeviceClient {
  getDevices(): Promise<Device[]>;
}

interface DeviceWebSocketRequest {
  type: string;
}

export interface WebSocketResponse<T> {
  type: string;
  requestId?: string;
  data: T;
}

/**
 * 외부 Device WebSocket 서버와 통신한다.
 */
export class DeviceWebSocketClient implements DeviceClient {
  private ws: WebSocket;
  private connected: Promise<void>;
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

    this.ws.on('message', (data) => {});
  }

  private send(request: DeviceWebSocketRequest) {
    this.ws.send(JSON.stringify(request));
  }

  getDevices(): Promise<Device[]> {
    const request: DeviceWebSocketRequest = {
      type: 'GET_DEVICES',
    };
    const response = this.send(request);
    return response.data;
  }
}
