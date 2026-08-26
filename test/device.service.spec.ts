import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpException, HttpStatus } from '@nestjs/common';

import { DeviceService } from '../src/device/device.service';
import { DeviceStatus } from '../src/device/entity/device.entity';
import { NodeJsonDBService } from '../src/common/db/node-json-db/node-json-db.service';
import { WebSocketClient } from '../src/common/client/device-websocket.client';
import { JobService } from '../src/job/job.service';
import { ERROR_MESSAGE } from '../src/common/constants/message.constant';

describe('DeviceService', () => {
  let deviceService: DeviceService;

  let dbService: {
    getDeviceById: ReturnType<typeof vi.fn>;
    addJob: ReturnType<typeof vi.fn>;
    updateDeviceStatus: ReturnType<typeof vi.fn>;
    deleteJob: ReturnType<typeof vi.fn>;
    updateJobStatus: ReturnType<typeof vi.fn>;
    updateJobCompleteAt: ReturnType<typeof vi.fn>;
  };

  let webSocketClient: {
    send: ReturnType<typeof vi.fn>;
  };

  let jobService: {
    createJob: ReturnType<typeof vi.fn>;
    failJob: ReturnType<typeof vi.fn>;
    completeJob: ReturnType<typeof vi.fn>;
    deleteJob: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    dbService = {
      getDeviceById: vi.fn(),
      addJob: vi.fn(),
      updateDeviceStatus: vi.fn(),
      deleteJob: vi.fn(),
      updateJobStatus: vi.fn(),
      updateJobCompleteAt: vi.fn(),
    };

    webSocketClient = {
      send: vi.fn(),
    };

    jobService = {
      createJob: vi.fn().mockReturnValue({ jobId: 'JOB_001' }),
      failJob: vi.fn().mockReturnValue(undefined),
      completeJob: vi.fn().mockReturnValue(undefined),
      deleteJob: vi.fn().mockReturnValue(undefined),
    };

    deviceService = new DeviceService(
      dbService as unknown as NodeJsonDBService,
      webSocketClient as unknown as WebSocketClient,
      jobService as unknown as JobService,
    );
  });

  const nonOnlineStatuses = Object.values(DeviceStatus).filter(
    (status) => status !== DeviceStatus.ONLINE,
  );

  it.each(nonOnlineStatuses)(
    '디바이스가 %s 상태이면 작업을 요청할 수 없다',
    async (status) => {
      dbService.getDeviceById.mockResolvedValue({
        deviceId: 'DEVICE_002',
        name: 'Galaxy S24',
        deviceStatus: status,
      });

      const deviceId = 'DEVICE_002';
      const command = 'OPEN_TOSS_APP';

      try {
        await deviceService.createDeviceJob(deviceId, command);
        expect.fail('Expected createDeviceJob to throw an error');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        const exception = error as HttpException;

        expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
        expect(exception.getResponse()).toBe(
          ERROR_MESSAGE.DEVICE_NOT_ONLINE(status),
        );
      }
    },
  );

  it('존재하지 않는 DeviceId로 작업 요청 시 실패한다', async () => {
    dbService.getDeviceById.mockResolvedValue(undefined);

    const request = deviceService.createDeviceJob('NOT_EXIST', 'OPEN_TOSS_APP');

    await expect(request).rejects.toMatchObject({
      status: HttpStatus.NOT_FOUND,
      response: ERROR_MESSAGE.DEVICE_NOT_FOUND,
    });

    expect(dbService.getDeviceById).toHaveBeenCalledWith('NOT_EXIST');
    expect(dbService.addJob).not.toHaveBeenCalled();
    expect(webSocketClient.send).not.toHaveBeenCalled();
  });

  it('같은 디바이스에 동시에 두 개의 작업을 요청할 수 없다', async () => {
    const deviceId = 'DEVICE_001';
    const command = 'OPEN_TOSS_APP';

    dbService.getDeviceById.mockResolvedValue({
      deviceId,
      name: 'Galaxy S25',
      deviceStatus: DeviceStatus.ONLINE,
    });

    // jobService.createJob.mockReturnValue('JOB_001');

    // 첫 번째 요청을 일부러 끝나지 않게 유지
    let resolveSocket!: (value: any) => void;

    webSocketClient.send.mockReturnValue(
      new Promise((resolve) => {
        resolveSocket = resolve;
      }),
    );

    // 첫 번째 요청 시작 → deviceLock 등록
    const firstRequest = deviceService.createDeviceJob(deviceId, command);

    // 첫 번째가 끝나기 전에 동일 디바이스로 두 번째 요청
    const secondRequest = deviceService.createDeviceJob(deviceId, command);

    await expect(secondRequest).rejects.toMatchObject({
      status: HttpStatus.CONFLICT,
      response: ERROR_MESSAGE.DEVICE_JOB_IN_PROGRESS,
    });

    // 첫 번째 요청 정상 종료
    resolveSocket({
      success: true,
      jobId: 'JOB_001',
    });

    await firstRequest;
  });
});
