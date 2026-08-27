import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReservationService } from '../reservation.service';
import { ReservationRepository } from '../reservation.repository';
import { ReservationProviderService } from '../reservation.provider.service';
import { CreateReservationRequestDto } from '../dto/create-reservation.request.dto';
import { ReservationStatus } from '../entity/reservation.entity';
import { ReservationProviderResponseDto } from '../dto/reservation-provider.response.dto';
import {
  LastErrorCode,
  PROVIDER_ERROR,
  ProviderError,
} from '../error/provider-reservation.error';

describe('ReservationService', () => {
  let reservationService: ReservationService;

  const mockRepository = {
    saveReservation: vi.fn<ReservationRepository['saveReservation']>(),
  };

  const mockProviderService = {
    reserve: vi.fn<ReservationProviderService['reserve']>(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationService,
        {
          provide: ReservationRepository,
          useValue: mockRepository,
        },
        {
          provide: ReservationProviderService,
          useValue: mockProviderService,
        },
      ],
    }).compile();

    reservationService = module.get<ReservationService>(ReservationService);
  });

  describe('create', () => {
    it('예약이 정상처리시 예약상태를 CONFIRMED로 바꾼다.', async () => {
      // given
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T11:00:00+09:00',
      };

      mockRepository.saveReservation.mockResolvedValue();
      const response: ReservationProviderResponseDto = {
        reservationId: 'reservationid',
      };
      mockProviderService.reserve.mockResolvedValue(response);

      // when
      const reservation = await reservationService.createReservation(request);

      // then
      expect(reservation.status).toEqual(ReservationStatus.CONFIRMED);
    });
    it.each(Object.values(LastErrorCode))(
      '예약 성공했지만 reservationId가 없거나 예약 실패시 PROVIDER_ERROR 맞는 상태로 바꾼다.',
      async (code) => {
        // given
        const request: CreateReservationRequestDto = {
          requestId: 'req_001',
          resourceId: 'res_001',
          userId: 'user',
          startsAt: '2026-08-27T10:00:00+09:00',
          endsAt: '2026-08-27T11:00:00+09:00',
        };

        mockRepository.saveReservation.mockResolvedValue();

        const PROVIDER_STATUS: Record<LastErrorCode, number | null> = {
          [LastErrorCode.PROVIDER_REJECTED]: 409,
          [LastErrorCode.PROVIDER_HTTP_ERROR]: 502,
          [LastErrorCode.PROVIDER_TIMEOUT]: null,
          [LastErrorCode.PROVIDER_NETWORK_ERROR]: null,
          [LastErrorCode.INVALID_PROVIDER_RESPONSE]: 200,
        };
        mockProviderService.reserve.mockRejectedValue(
          new ProviderError(code, PROVIDER_STATUS[code]),
        );

        // when
        const reservation = await reservationService.createReservation(request);
        console.log(reservation);
        expect(reservation.lastError).toMatchObject({
          code: code,
          message: PROVIDER_ERROR[code].message,
          providerStatus: PROVIDER_STATUS[code],
        });
      },
    );
  });
});
