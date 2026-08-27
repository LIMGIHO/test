import { Controller, Module, Post } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(ProviderMockModule);
  await app.listen(4000);
}

@Controller()
class ProviderMockController {
  @Post()
  reserve() {
    return {
      success: true,
      reservationId: '',
    };
  }
}

@Module({
  controllers: [ProviderMockController],
})
class ProviderMockModule {}

bootstrap();
