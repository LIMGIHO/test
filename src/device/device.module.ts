import { Module } from '@nestjs/common';
import { DeviceService } from './device.service';
import { DeviceController } from './device.controller';
import { CommonModule } from 'src/common/common.module';
import { JobModule } from 'src/job/job.module';

@Module({
  imports: [CommonModule, JobModule],
  controllers: [DeviceController],
  providers: [DeviceService],
})
export class DeviceModule {}
