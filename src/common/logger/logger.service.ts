import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService {
  private readonly logger = new Logger();

  log(message: string, context?: string) {
    this.logger.log(message, context);
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, context);
  }

  error(message: string, error?: unknown, context?: string) {
    const errDetail = error instanceof Error ? error.stack : String(error);

    this.logger.error(message, errDetail, context);
  }
}
