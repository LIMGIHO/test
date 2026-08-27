import { Module } from '@nestjs/common';
import { ReservationController } from './reservation.controller';
import { ReservationService } from './reservation.service';
import { CommonModule } from 'src/common/common.module';
import { ReservationRepository } from './reservation.repository';

@Module({
  imports: [CommonModule],
  providers: [ReservationService, ReservationRepository],
  controllers: [ReservationController],
})
export class ReservationModule {}
