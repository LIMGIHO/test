import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpException, HttpStatus } from '@nestjs/common';

import { JobService } from '../src/job/job.service';
import { NodeJsonDBService } from '../src/common/db/node-json-db/node-json-db.service';
import { Job, JobStatus } from '../src/job/entity/job.entity';
import { ERROR_MESSAGE } from '../src/common/constants/message.constant';

describe('JobService', () => {
  let jobService: JobService;

  let dbService: {
    getJobById: ReturnType<typeof vi.fn>;
    deleteJob: ReturnType<typeof vi.fn>;
    updateJobStatus: ReturnType<typeof vi.fn>;
    updateJobCompleteAt: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    dbService = {
      getJobById: vi.fn(),
      deleteJob: vi.fn(),
      updateJobStatus: vi.fn(),
      updateJobCompleteAt: vi.fn(),
    };

    jobService = new JobService(dbService as unknown as NodeJsonDBService);
  });

  describe('createJob', () => {
    it('PENDING 상태의 Job을 생성한다', () => {
      const deviceId = 'DEVICE_001';
      const command = 'OPEN_TOSS_APP';

      const job = jobService.createJob(deviceId, command);

      expect(job.jobId).toBeDefined();
      expect(job.deviceId).toBe(deviceId);
      expect(job.command).toBe(command);
      expect(job.status).toBe(JobStatus.PENDING);
      expect(job.createdAt).toBeDefined();

      // PENDING 상태라면 아직 실행 시작 전이라는 정책이라면
      // startedAt은 비어 있어야 함
      expect(job.startedAt).toBe('');
      expect(job.completedAt).toBe('');
    });
  });

  describe('getJobById', () => {
    it('존재하는 Job을 반환한다', async () => {
      const job = {
        jobId: 'JOB_001',
        deviceId: 'DEVICE_001',
        command: 'OPEN_TOSS_APP',
        status: JobStatus.COMPLETED,
        createdAt: '2026-08-26T10:00:00.000Z',
        startedAt: '2026-08-26T10:00:01.000Z',
        completedAt: '2026-08-26T10:00:02.000Z',
      } as Job;

      dbService.getJobById.mockResolvedValue(job);

      const result = await jobService.getJobById('JOB_001');

      expect(result).toBe(job);
      expect(dbService.getJobById).toHaveBeenCalledWith('JOB_001');
      expect(dbService.getJobById).toHaveBeenCalledTimes(1);
    });

    it('존재하지 않는 Job이면 404 예외를 발생시킨다', async () => {
      dbService.getJobById.mockResolvedValue(undefined);

      try {
        await jobService.getJobById('NOT_EXIST');
        expect.fail('Expected getJobById to throw');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);

        const exception = error as HttpException;

        expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect(exception.getResponse()).toBe(ERROR_MESSAGE.JOB_NOT_FOUND);
      }

      expect(dbService.getJobById).toHaveBeenCalledWith('NOT_EXIST');
    });
  });

  describe('deleteJob', () => {
    it('Job 삭제를 DB에 요청한다', async () => {
      dbService.deleteJob.mockResolvedValue(undefined);

      await jobService.deleteJob('JOB_001');

      expect(dbService.deleteJob).toHaveBeenCalledWith('JOB_001');
      expect(dbService.deleteJob).toHaveBeenCalledTimes(1);
    });
  });

  describe('completeJob', () => {
    it('Job 상태를 COMPLETED로 변경하고 완료 시간을 기록한다', async () => {
      dbService.updateJobStatus.mockResolvedValue(undefined);
      dbService.updateJobCompleteAt.mockResolvedValue(undefined);

      await jobService.completeJob('JOB_001');

      expect(dbService.updateJobStatus).toHaveBeenCalledWith(
        'JOB_001',
        JobStatus.COMPLETED,
      );

      expect(dbService.updateJobCompleteAt).toHaveBeenCalledWith('JOB_001');
    });
  });

  describe('failJob', () => {
    it('Job 상태를 FAILED로 변경한다', async () => {
      dbService.updateJobStatus.mockResolvedValue(undefined);

      await jobService.failJob('JOB_001');

      expect(dbService.updateJobStatus).toHaveBeenCalledWith(
        'JOB_001',
        JobStatus.FAILED,
      );
    });
  });
});
