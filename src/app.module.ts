import { Module } from '@nestjs/common';
import { ReservationModule } from './reservation/reservation.module';
import { CommonModule } from './common/common.module';

@Module({
  imports: [ReservationModule, CommonModule],
})
export class AppModule {}
