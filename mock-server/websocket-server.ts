import { WebSocketServer } from 'ws';
import { DEVICE_LIST } from './device-mock-data';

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
        const message = JSON.parse(data.toString());

        if (message.type === 'GET_DEVICES') {
          ws.send(
            JSON.stringify({
              type: message.type,
              data: DEVICE_LIST,
            }),
          );
        }
      });
    });

    /**
     * TODO
     * 에러 시 재접속 처리 추가
     */
  }
}
