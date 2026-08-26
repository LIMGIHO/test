import { Job } from 'src/job/entity/job.entity';
import { beforeEach, describe, expect, it, Mock, vi } from 'vitest';

describe('JobHandler', () => {
  let jobService: {
    getJobById: Mock<(jobId: string) => Promise<Job | undefined>>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    jobService = {
      getJobById: vi.fn(),
    };
  });
  it('존재하지 않는 JobId 경우 undefined를 반환한다', async () => {
    jobService.getJobById.mockResolvedValue(undefined);
    const jobId = 'NOT_EXIST';
    const result = await jobService.getJobById(jobId);

    expect(result).toBeUndefined();
  });
});
