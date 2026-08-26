import { WebSocketServer } from 'ws';
import { WebSocketServerService } from './websocket-server.service';
import { DeviceStatus } from 'src/device/entity/device.entity';
import { Job, JobStatus } from 'src/job/entity/job.entity';

export class MockWebSocketServer {
  private ws: WebSocketServer;
  constructor(
    private readonly serverService: WebSocketServerService
  ) {
    this.ws = new WebSocketServer({
      port: 4001,
    });
  }

  start() {
    this.ws.on('connection', (ws) => {
      ws.on('message', async (data) => {
        const message = JSON.parse(data.toString());

        if (message.type === 'GET_DEVICES') {
          const devices = await this.serverService.getDevicesList();
          ws.send(
            JSON.stringify({
              success: true,
              type: message.type,
              requestId: message.requestId,
              data: devices,
            }),
          );
        } else if (message.type === 'SET_DEVICE_JOB') {
          const device = await this.serverService.getDevice(message.deviceId);

          if (!device) {
            ws.send(
              JSON.stringify({
                success: false,
                type: message.type,
                requestId: message.requestId,
                message: 'Device not found',
              }),
            );
            return;
          }

          if (device.deviceStatus !== DeviceStatus.ONLINE) {
            ws.send(
              JSON.stringify({
                success: false,
                type: message.type,
                requestId: message.requestId,
                message: 'Device is not online. Try again later.',
              }),
            );
            return;
          }
          
          await this.serverService.createDeviceJob(message.deviceId, DeviceStatus.BUSY);
          const job = new Job(
            crypto.randomUUID(),
            message.deviceId,
            JobStatus.RUNNING,
            message.job.command,
            new Date().toISOString(),
            '',
            '',
          )
          await this.serverService.createJob(job);

          ws.send(
            JSON.stringify({
              success: true,
              type: message.type,
              requestId: message.requestId,
              data: {
                device,
                jobId: job.jobId,
                success: true,
              },
              message: 'Job set successfully',
            }),
          );
        } else if (message.type === 'GET_JOB') {
          const job = await this.serverService.getJobById(message.jobId);

          if (!job) {
            ws.send(
              JSON.stringify({
                success: false,
                type: message.type,
                requestId: message.requestId,
                message: 'Job not found',
              }),
            );
            return;
          }

          ws.send(
            JSON.stringify({
              success: true,
              type: message.type,
              requestId: message.requestId,
              data: job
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
