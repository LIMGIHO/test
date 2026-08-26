import { Injectable } from '@nestjs/common';
import { Job } from './entity/job.entity';
import { NodeJsonDBService } from 'src/common/db/node-json-db/node-json-db.service';

@Injectable()
export class JobService {
  constructor(private readonly dbService: NodeJsonDBService) {}

  createJobId() {
    return crypto.randomUUID();
  }

  async getJobById(jobId: string): Promise<Job | undefined> {
    return await this.dbService.getJobById(jobId);
  }
}
