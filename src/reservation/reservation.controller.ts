import { Body, Controller, Inject, Post } from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { ReservationService } from './reservation.service';

@Controller('reservations')
export class ReservationController {
  constructor(
    @Inject(ReservationService)
    private readonly reservationService: ReservationService,
  ) {}

  @Post()
  async CreateReservation(
    @Body() request: CreateReservationRequestDto,
  ): Promise<void> {
    await this.reservationService.createReservation(request);
  }
}
