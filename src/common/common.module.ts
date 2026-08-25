import { Module } from '@nestjs/common';
import { LoggerService } from './logger/logger.service';

@Module({
  imports: [LoggerService],
  providers: [LoggerService],
})
export class CommonModule {}
