import {
  ConflictException,
  Controller,
  InternalServerErrorException,
  Logger,
  Module,
  Post,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { randomUUID } from 'crypto';
import { existsSync } from 'fs';
import { loadEnvFile } from 'process';

if (existsSync('.env')) {
  loadEnvFile();
}
async function bootstrap() {
  const app = await NestFactory.create(ProviderMockModule);
  const port = process.env.PROVIDER_PORT ?? 4000;
  await app.listen(port);

  Logger.log(`Provider listening on ${port}`);
}

@Controller('reservations')
class ProviderMockController {
  @Post()
  reserve() {
    const random = Math.random();

    if (random < 0.6) {
      return {
        success: true,
        reservationId: randomUUID(),
      };
    }

    // PROVIDER_REJECTED
    if (random < 0.8) {
      throw new ConflictException();
    }

    // INVALID_PROVIDER_RESPONSE
    if (random < 0.85) {
      return {
        success: true,
        reservationId: null,
      };
    }

    // PROVIDER_HTTP_ERROR
    if (random < 0.9) {
      throw new InternalServerErrorException();
    }

    // PROVIDER_TIMEOUT
    if (random < 0.95) {
      return new Promise<void>((resolve) => setTimeout(resolve, 3000));
    }
  }
}

@Module({
  controllers: [ProviderMockController],
})
class ProviderMockModule {}

bootstrap();
