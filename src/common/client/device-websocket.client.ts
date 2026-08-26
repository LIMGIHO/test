import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import WebSocket from 'ws';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

export interface WebSocketRequest {
  jobId: string;
  deviceId: string;
  command: string;
}

export interface WebSocketResponse {
  success: boolean;
  jobId: string;
  message?: string;
}

/**
 * 외부 Device WebSocket 서버와 통신한다.
 */
@Injectable()
export class WebSocketClient {
  private ws?: WebSocket;
  private connected: Promise<void>;
  private jobQueue = new Map<
    string,
    {
      resolve: (response: WebSocketResponse) => void;
      reject: (error: Error) => void;
      timeout: NodeJS.Timeout;
    }
  >();

  constructor() {
    this.connected = this.initialize();
  }

  private async initialize(): Promise<void> {
    await this.connect();
    if (!this.ws) {
      throw new Error(ERROR_MESSAGE.WEBSOCKET_CONNECTION_FAILED);
    }

    this.registerListeners(this.ws);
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

  private registerListeners(ws: WebSocket): void {
    ws.on('message', (data) => {
      const raw = Array.isArray(data)
        ? Buffer.concat(data)
        : Buffer.isBuffer(data)
          ? data
          : Buffer.from(data);
      const { success, jobId, message } = JSON.parse(
        raw.toString('utf-8'),
      ) as WebSocketResponse;

      const job = this.jobQueue.get(jobId);
      if (!job) {
        return;
      }

      clearTimeout(job.timeout);
      this.jobQueue.delete(jobId);

      if (!success) {
        job.reject(
          new HttpException(
            message ?? ERROR_MESSAGE.DEVICE_JOB_CREATION_FAILED,
            HttpStatus.INTERNAL_SERVER_ERROR,
          ),
        );
        return;
      }

      job.resolve({ jobId, success });
    });

    ws.on('close', () => {
      this.connected = this.initialize();
    });
  }

  async send(request: WebSocketRequest): Promise<WebSocketResponse> {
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

    return new Promise<WebSocketResponse>((resolve, reject) => {
      const { jobId } = request;

      if (!jobId) {
        reject(new Error(ERROR_MESSAGE.REQUESTID_REQUIRED));
        return;
      }

      const timeout = setTimeout(() => {
        this.jobQueue.delete(jobId);
        reject(
          new HttpException(
            ERROR_MESSAGE.WEBSOCKET_TIMEOUT,
            HttpStatus.GATEWAY_TIMEOUT,
          ),
        );
      }, 3000);

      this.jobQueue.set(jobId, {
        resolve,
        reject,
        timeout,
      });

      ws.send(JSON.stringify(request));
    });
  }
}
