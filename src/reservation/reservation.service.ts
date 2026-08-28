import { Inject, Injectable } from '@nestjs/common';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { Reservation, ReservationStatus } from './entity/reservation.entity';
import { ReservationProviderService } from './reservation.provider.service';
import { ProviderError } from './error/provider-reservation.error';
import { ReservationRepository } from './reservation.repository';
import {
  ReservationNotFoundError,
  ReservationNotRetryableError,
} from './error/reservation.error';
import { CreateReservationResponseDto } from './dto/reservation-provider.response.dto';

@Injectable()
export class ReservationService {
  private requestLock = new Map<string, Promise<Reservation>>();
  private retryLock = new Map<string, Promise<Reservation>>();
  constructor(
    @Inject(ReservationProviderService)
    private readonly providerService: ReservationProviderService,
    @Inject(ReservationRepository)
    private readonly repository: ReservationRepository,
  ) {}

  async getReservation(requestId: string): Promise<Reservation> {
    const reservation = await this.repository.getReservation(requestId);
    if (!reservation) {
      throw new ReservationNotFoundError(requestId);
    }

    return reservation;
  }

  async createReservation(
    request: CreateReservationRequestDto,
  ): Promise<CreateReservationResponseDto> {
    /**
     * 이미 처리되고 있는 요청이 있는지 확인
     */
    const process = this.requestLock.get(request.requestId);
    if (process) {
      return {
        reservation: await process,
        isCreated: false,
      };
    }
    try {
      let isCreated = false;
      const promise = (async (): Promise<Reservation> => {
        const result = await this.createOrGetReservation(request);

        isCreated = result.isCreated;
        if (!isCreated) {
          return result.reservation;
        }
        return await this.processReservation(result.reservation);
      })();
      this.requestLock.set(request.requestId, promise);

      /**
       * 응답 반환
       */
      return {
        reservation: await promise,
        isCreated: isCreated,
      };
    } finally {
      this.requestLock.delete(request.requestId);
    }
  }

  async retryReservation(requestId: string): Promise<Reservation> {
    /**
     * 이미 처리되고 있는 요청이 있는지 확인
     */
    const process = this.retryLock.get(requestId);
    if (process) {
      return await process;
    }
    try {
      const promise = (async (): Promise<Reservation> => {
        /**
         * Reservation 조회 후 Failed 인건만 재시도
         * 없을경우 404 반환
         * Failed 이 아닐경우 409 반환
         */
        const reservation = await this.getReservation(requestId);

        if (!reservation) {
          throw new ReservationNotFoundError(requestId);
        }

        if (reservation.status !== ReservationStatus.FAILED) {
          throw new ReservationNotRetryableError(reservation.status);
        }

        /**
         * attemptCount 증가
         * 상태 PENDING 처리
         */
        reservation.retry();

        /**
         * Reservation 프로바이더 요청
         */
        return await this.processReservation(reservation);
      })();
      this.retryLock.set(requestId, promise);

      /**
       * 응답 200 반환
       */
      return await promise;
    } finally {
      this.retryLock.delete(requestId);
    }
  }

  //-------------------------------------------------------
  // Private Methods
  //-------------------------------------------------------
  private async createOrGetReservation(
    request: CreateReservationRequestDto,
  ): Promise<{ reservation: Reservation; isCreated: boolean }> {
    /**
     * TODO
     * 이미 요청한 예약이 있는지 확인
     */
    let reservation: Reservation;
    let isCreated: boolean = true;
    const exist = await this.repository.getReservation(request.requestId);
    if (exist) {
      reservation = exist;
      isCreated = false;
    } else {
      const currentTime = new Date().toISOString();
      reservation = new Reservation(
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
    }

    return {
      reservation,
      isCreated,
    };
  }

  private async processReservation(
    reservation: Reservation,
  ): Promise<Reservation> {
    await this.repository.saveReservation(reservation);

    /**
     * Provider 호출
     */
    try {
      const { reservationId } = await this.providerService.reserve({
        requestId: reservation.requestId,
        resourceId: reservation.resourceId,
        userId: reservation.userId,
        startsAt: reservation.startsAt,
        endsAt: reservation.endsAt,
      });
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
    return reservation;
  }
}
