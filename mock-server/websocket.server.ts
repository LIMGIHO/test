import WebSocket, { WebSocketServer } from 'ws';
import { DevicesHandler } from '../src/device/device.handler';
import { JobHandler } from '../src/job/job.handler';

export class MockWebSocketServer {
  private ws: WebSocketServer;

  constructor() {
    this.ws = new WebSocketServer({
      port: 4001,
    });
  }

  start() {
    this.ws.on('connection', (ws) => {
      ws.on('message', async (data) => {
        const message = JSON.parse(data.toString());

        try {
          // 실제 모바일 디바이스가 작업하는 것처럼 처리
          await new Promise((resolve) => setTimeout(resolve, 1000));

          ws.send(
            JSON.stringify({
              success: true,
              jobId: message.jobId,
            }),
          );
        } catch (error) {
          ws.send(
            JSON.stringify({
              success: false,
              jobId: message.jobId,
              message: error instanceof Error ? error.message : 'Unknown error',
            }),
          );
        }
      });
    });
  }
}
