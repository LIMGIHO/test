import { WebSocketServerService } from 'mock-server/websocket.server.service';
import { WebSocketRequest } from 'src/common/client/device-websocket.client';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';

export class JobHandler {
  constructor(private readonly serverService: WebSocketServerService) {}

  async getJob(message: WebSocketRequest, ws: WebSocket) {
    if (!message.jobId) {
      ws.send(
        JSON.stringify({
          success: false,
          type: message.type,
          requestId: message.requestId,
          message: ERROR_MESSAGE.JOBID_REQUIRED,
        }),
      );
      return;
    }

    const job = await this.serverService.getJobById(message.jobId);

    if (!job) {
      ws.send(
        JSON.stringify({
          success: false,
          type: message.type,
          requestId: message.requestId,
          message: ERROR_MESSAGE.JOB_NOT_FOUND,
        }),
      );
      return;
    }

    ws.send(
      JSON.stringify({
        success: true,
        type: message.type,
        requestId: message.requestId,
        data: job,
      }),
    );
  }
}
