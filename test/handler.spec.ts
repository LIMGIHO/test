import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DeviceStatus } from '../src/device/entity/device.entity';
import { DevicesHandler } from 'mock-server/handlers/device.handler';
import { WebSocketServerService } from 'mock-server/websocket.server.service';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import { MESSAGE_TYPE } from 'src/common/constants/types';
import { JobHandler } from 'mock-server/handlers/job.handler';

const send = vi.fn();
const ws = {
  send,
} as any;
describe('DeviceHandler', () => {
  let handler: DevicesHandler;
  let serverService: {
    getDevice: ReturnType<typeof vi.fn>;
    createDeviceJob: ReturnType<typeof vi.fn>;
    createJob: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    serverService = {
      getDevice: vi.fn(),
      createDeviceJob: vi.fn(),
      createJob: vi.fn(),
    };

    handler = new DevicesHandler(
      serverService as unknown as WebSocketServerService,
    );
  });

  const nonOnlineStatuses = Object.values(DeviceStatus).filter(
    (status) => status !== DeviceStatus.ONLINE,
  );

  it.each(nonOnlineStatuses)(
    '디바이스가 ONLINE이 아닐시에는 작업을 요청할 수 없다',
    async (status) => {
      serverService.getDevice.mockResolvedValue({
        deviceId: 'DEVICE_002',
        name: 'Galaxy S24',
        deviceStatus: status,
      });

      const message = {
        type: 'SET_DEVICE_JOB',
        requestId: 'request-1',
        deviceId: 'DEVICE_002',
        job: {
          command: 'OPEN_TOSS_APP',
        },
      };

      await handler.setDeviceJob(message, ws);

      expect(send).toHaveBeenCalledTimes(1);

      expect(JSON.parse(send.mock.calls[0][0])).toEqual({
        success: false,
        type: MESSAGE_TYPE.SET_DEVICE_JOB,
        requestId: 'request-1',
        message: ERROR_MESSAGE.DEVICE_NOT_ONLINE(status),
      });

      expect(serverService.createDeviceJob).not.toHaveBeenCalled();
      expect(serverService.createJob).not.toHaveBeenCalled();
    },
  );

  it('존재하지 않는 DeviceId 경우 작업요청 실패한다', async () => {
    serverService.getDevice.mockResolvedValue(undefined);
    const message = {
      type: MESSAGE_TYPE.SET_DEVICE_JOB,
      requestId: 'request-1',
      deviceId: 'NOT_EXIST',
      job: {
        command: 'OPEN_TOSS_APP',
      },
    };

    await handler.setDeviceJob(message, ws);

    expect(serverService.getDevice).toHaveBeenCalledWith('NOT_EXIST');

    expect(send).toHaveBeenCalledTimes(1);

    expect(JSON.parse(send.mock.calls[0][0])).toEqual({
      success: false,
      type: MESSAGE_TYPE.SET_DEVICE_JOB,
      requestId: 'request-1',
      message: ERROR_MESSAGE.DEVICE_NOT_FOUND,
    });

    expect(serverService.createDeviceJob).not.toHaveBeenCalled();
  });

  it('deviceId가 undefined인 경우 작업요청 실패한다', async () => {
    serverService.getDevice.mockResolvedValue(undefined);
    const message = {
      type: MESSAGE_TYPE.SET_DEVICE_JOB,
      requestId: 'request-1',
      // deviceId: '' undefined,
      job: {
        command: 'OPEN_TOSS_APP',
      },
    };

    await handler.setDeviceJob(message, ws);

    expect(send).toHaveBeenCalledTimes(1);

    expect(JSON.parse(send.mock.calls[0][0])).toEqual({
      success: false,
      type: MESSAGE_TYPE.SET_DEVICE_JOB,
      requestId: 'request-1',
      message: ERROR_MESSAGE.DEVICEID_REQUIRED,
    });

    expect(serverService.createDeviceJob).not.toHaveBeenCalled();
  });
});

describe('JobHandler', () => {
  let handler: JobHandler;
  let serverService: {
    getJobById: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    serverService = {
      getJobById: vi.fn(),
    };

    handler = new JobHandler(
      serverService as unknown as WebSocketServerService,
    );
  });
  it('존재하지 않는 JobId 경우 조회 실패한다', async () => {
    serverService.getJobById.mockResolvedValue(undefined);
    const message = {
      type: MESSAGE_TYPE.GET_JOB,
      jobId: 'NOT_EXIST',
    };

    await handler.getJob(message, ws);

    expect(serverService.getJobById).toHaveBeenCalledWith('NOT_EXIST');

    expect(send).toHaveBeenCalledTimes(1);

    expect(JSON.parse(send.mock.calls[0][0])).toEqual({
      success: false,
      type: MESSAGE_TYPE.GET_JOB,
      message: ERROR_MESSAGE.JOB_NOT_FOUND,
    });
  });
});
