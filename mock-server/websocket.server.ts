import WebSocket, { WebSocketServer } from 'ws';
import { WebSocketRequest } from 'src/common/client/device-websocket.client';
import { DevicesHandler } from './handlers/device.handler';
import { JobHandler } from './handlers/job.handler';
import { MESSAGE_TYPE } from 'src/common/constants/types';

type WebSocketHandler = (
  message: WebSocketRequest,
  ws: WebSocket,
) => Promise<void>;

export class MockWebSocketServer {
  private ws: WebSocketServer;
  private readonly handlers: Record<string, WebSocketHandler>;

  constructor(
    private readonly devicesHandler: DevicesHandler,
    private readonly jobHandler: JobHandler,
  ) {
    this.ws = new WebSocketServer({
      port: 4002,
    });

    this.handlers = {
      [MESSAGE_TYPE.GET_DEVICES]: this.devicesHandler.getDevices.bind(
        this.devicesHandler,
      ),
      [MESSAGE_TYPE.SET_DEVICE_JOB]: this.devicesHandler.setDeviceJob.bind(
        this.devicesHandler,
      ),
      [MESSAGE_TYPE.GET_JOB]: this.jobHandler.getJob.bind(this.jobHandler),
    };
  }

  start() {
    this.ws.on('connection', (ws) => {
      ws.on('message', async (data) => {
        const message = JSON.parse(data.toString());

        const handler = this.handlers[message.type];

        if (!handler) {
          ws.send(
            JSON.stringify({
              success: false,
              type: message.type,
              requestId: message.requestId,
              message: `Unsupport type : (${message.type}).`,
            }),
          );
          return;
        }

        await handler(message, ws);
      });
    });

    /**
     * TODO
     * 에러 시 재접속 처리 추가
     */
  }
}
