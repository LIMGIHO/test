import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Job, JobStatus } from './entity/job.entity';
import { NodeJsonDBService } from 'src/common/db/node-json-db/node-json-db.service';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';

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
      '',
      '',
    );
  }

  async getJobById(jobId: string): Promise<Job> {
    const job = await this.dbService.getJobById(jobId);
    if (!job) {
      throw new HttpException(
        ERROR_MESSAGE.JOB_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }
    return job;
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
