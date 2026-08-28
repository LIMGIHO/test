import { Module } from '@nestjs/common';
import { ReservationController } from './reservation.controller';
import { ReservationService } from './reservation.service';
import { CommonModule } from 'src/common/common.module';
import { ReservationRepository } from './reservation.repository';
import { ReservationProviderService } from './reservation.provider.service';

@Module({
  imports: [CommonModule],
  providers: [
    ReservationService,
    ReservationRepository,
    ReservationProviderService,
  ],
  controllers: [ReservationController],
})
export class ReservationModule {}
