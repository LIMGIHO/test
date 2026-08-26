import { Injectable } from '@nestjs/common';
import { Job, JobStatus } from './entity/job.entity';
import { NodeJsonDBService } from 'src/common/db/node-json-db/node-json-db.service';

@Injectable()
export class JobService {
  constructor(private readonly dbService: NodeJsonDBService) {}

  createJob(deviceId: string, command: string) {
    return new Job(
      crypto.randomUUID(),
      deviceId,
      command,
      JobStatus.PENDING,
      new Date().toISOString(),
      new Date().toISOString(),
      '',
    );
  }

  async getJobById(jobId: string): Promise<Job | undefined> {
    return await this.dbService.getJobById(jobId);
  }

  async deleteJob(jobId: string): Promise<void> {
    return await this.dbService.deleteJob(jobId);
  }

  async completeJob(jobId: string): Promise<void> {
    await this.dbService.updateJobStatus(jobId, JobStatus.COMPLETED);
    await this.dbService.updateJobCompleteAt(jobId);
  }

  async failJob(jobId: string): Promise<void> {
    await this.dbService.updateJobStatus(jobId, JobStatus.FAILED);
  }
}
