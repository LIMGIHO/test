import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { Reservation, ReservationStatus } from './entity/reservation.entity';
import { ReservationProviderService } from './reservation.provider.service';
import { ProviderError } from './error/provider-reservation.error';
import { ReservationRepository } from './reservation.repository';
import { ReservationNotFoundError } from './error/reservation.error';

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
     * TODO
     * 이미 요청한 예약이 있는지 확인
     */
    const exist = await this.repository.getReservation(request.requestId);
    if (exist) {
    }

    /**
     * Reservation 객체 생성
     */
    const currentTime = new Date().toISOString();
    const reservation = new Reservation(
      request.requestId,
      request.resourceId,
      request.userId,
      request.startsAt,
      request.endsAt,
      ReservationStatus.PENDING,
      null,
      1,
      null,
      currentTime,
      currentTime,
    );

    await this.repository.saveReservation(reservation);

    /**
     * Provider 호출
     */
    try {
      const { reservationId } = await this.providerService.reserve(request);
      reservation.confirm(reservationId);
    } catch (error) {
      if (!(error instanceof ProviderError)) {
        throw error;
      }
      reservation.fail(error.reservationStatus, {
        code: error.code,
        message: error.message,
        providerStatus: error.providerStatus,
      });
      await this.repository.saveReservation(reservation);
      return reservation;
    }

    /**
     * Provider 응답 DB 반영
     */
    await this.repository.saveReservation(reservation);

    /**
     * 응답 반환
     */
    return reservation;
  }

  async getReservation(requestId: string): Promise<Reservation> {
    const reservation = await this.repository.getReservation(requestId);
    if (!reservation) {
      throw new ReservationNotFoundError(requestId);
    }

    return reservation;
  }
}
