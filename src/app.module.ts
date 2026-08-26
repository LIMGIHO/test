import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommonModule } from './common/common.module';
import { DeviceModule } from './device/device.module';
import { JobModule } from './job/job.module';

@Module({
  imports: [CommonModule, DeviceModule, JobModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
