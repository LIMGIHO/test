import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Res,
} from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { ReservationService } from './reservation.service';
import { Reservation } from './entity/reservation.entity';
import type { Response } from 'express';

@Controller('reservations')
export class ReservationController {
  constructor(
    @Inject(ReservationService)
    private readonly reservationService: ReservationService,
  ) {}

  @Post()
  async createReservation(
    @Body() request: CreateReservationRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Reservation> {
    const result = await this.reservationService.createReservation(request);
    response.status(result.isCreated ? 201 : 200);
    return result.reservation;
  }

  @Get(':requestId')
  async getReservation(@Param('requestId') requestId: string) {
    return await this.reservationService.getReservation(requestId);
  }

  @Post(':requestId/retry')
  @HttpCode(HttpStatus.OK)
  async retryReservation(
    @Param('requestId') requestId: string,
  ): Promise<Reservation> {
    return await this.reservationService.retryReservation(requestId);
  }
}
