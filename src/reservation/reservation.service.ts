import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { Reservation, ReservationStatus } from './entity/reservation.entity';
import { ReservationProviderService } from './reservation.provider.service';
import { ProviderError } from './error/provider-reservation.error';
import { ReservationRepository } from './reservation.repository';

@Injectable()
export class ReservationService {
  constructor(
    @Inject(ReservationProviderService)
    private readonly providerService: ReservationProviderService,
    @Inject(ReservationRepository)
    private readonly repository: ReservationRepository,
  ) {}

  async createReservation(request: CreateReservationRequestDto) {
    /**
     * Reservation 객체 생성
     */
    const reservation = new Reservation(
      request.requestId,
      request.resourceId,
      request.userId,
      request.startsAt,
      request.endsAt,
      ReservationStatus.PENDING,
      null,
      0,
      null,
      new Date().toISOString(),
    );

    /**
     * Provider 예약 호출
     */
    let reservationStatus = ReservationStatus.CONFIRMED;
    let reservationId: string;
    try {
      const { reservationId: id } = await this.providerService.reserve(request);
      reservationId = id;
    } catch (error) {
      if (error instanceof ProviderError) {
        reservationStatus = error.reservationStatus;
      }

      throw error;
    }

    /**
     * Provider 응답 DB 반영
     */
    reservation.setStatus(reservationStatus);
    this.repository.saveReservation(reservation);

    /**
     * 응답 반환
     */
    return reservation;
  }
}
