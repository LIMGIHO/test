import WebSocket, { WebSocketServer } from 'ws';

interface JobMessage {
  jobId: string;
  deviceId: string;
  command: string;
}

export class MockWebSocketServer {
  private ws: WebSocketServer;

  constructor() {
    this.ws = new WebSocketServer({
      port: 4001,
    });
  }

  start() {
    this.ws.on('connection', (ws) => {
      ws.on('message', (data) => {
        let message: JobMessage;
        try {
          const raw = Array.isArray(data)
            ? Buffer.concat(data)
            : Buffer.isBuffer(data)
              ? data
              : Buffer.from(data);
          message = JSON.parse(raw.toString('utf8')) as JobMessage;
        } catch {
          ws.send(
            JSON.stringify({ success: false, message: 'Invalid payload' }),
          );
          return;
        }

        // 실제 모바일 디바이스가 작업하는 것처럼 처리
        setTimeout(() => {
          ws.send(
            JSON.stringify({
              success: true,
              jobId: message.jobId,
            }),
          );
        }, 1000);
      });
    });
  }
}
