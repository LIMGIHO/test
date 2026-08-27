import { Body, Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { ReservationService } from './reservation.service';
import { Reservation } from './entity/reservation.entity';

@Controller('reservations')
export class ReservationController {
  constructor(
    @Inject(ReservationService)
    private readonly reservationService: ReservationService,
  ) {}

  @Post()
  async createReservation(
    @Body() request: CreateReservationRequestDto,
  ): Promise<Reservation> {
    return await this.reservationService.createReservation(request);
  }

  @Get(':requestId')
  async getReservation(@Param('requestId') requestId: string) {
    return await this.reservationService.getReservation(requestId);
  }
}
