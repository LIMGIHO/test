import { Controller, Get, Param } from '@nestjs/common';
import { JobService } from './job.service';

@Controller('jobs')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Get(':jobId')
  getJobById(@Param('jobId') jobId: string) {
    return this.jobService.getJobById(jobId);
  }

}
