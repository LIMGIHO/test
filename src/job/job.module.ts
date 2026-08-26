import { Module } from '@nestjs/common';
import { CommonModule } from 'src/common/common.module';
import { JobController } from './job.controller';
import { JobService } from './job.service';

@Module({
  imports: [CommonModule],
  controllers: [JobController],
  providers: [JobService],
  exports: [JobService],
})
export class JobModule {}
