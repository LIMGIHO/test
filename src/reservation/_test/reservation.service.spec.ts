import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReservationService } from '../reservation.service';
import { ReservationRepository } from '../reservation.repository';
import { ReservationProviderService } from '../reservation.provider.service';
import { CreateReservationRequestDto } from '../dto/create-reservation.request.dto';
import { Reservation, ReservationStatus } from '../entity/reservation.entity';
import { ReservationProviderResponseDto } from '../dto/reservation-provider.response.dto';
import {
  LastErrorCode,
  PROVIDER_ERROR,
  ProviderError,
} from '../error/provider-reservation.error';
import {
  ReservationNotFoundError,
  ReservationNotRetryableError,
} from '../error/reservation.error';

describe('ReservationService', () => {
  let reservationService: ReservationService;

  const mockRepository = {
    saveReservation: vi.fn<ReservationRepository['saveReservation']>(),
    getReservation: vi.fn<ReservationRepository['getReservation']>(),
  };

  const mockProviderService = {
    reserve: vi.fn<ReservationProviderService['reserve']>(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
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
      const { reservation, isCreated } =
        await reservationService.createReservation(request);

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
        const { reservation } =
          await reservationService.createReservation(request);
        expect(reservation.lastError).toMatchObject({
          code: code,
          message: PROVIDER_ERROR[code].message,
          providerStatus: PROVIDER_STATUS[code],
        });
      },
    );
    it('같은 requestId를 동시에 여러개 보내면 provider를 한번만 호출하고 결과값을 모든 requestId에 반환한다.', async () => {
      // given
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T11:00:00+09:00',
      };

      //1. 기존 예약 조회
      mockRepository.getReservation.mockResolvedValue(null);

      //2. PENDING 저장 및 최종 상태 저장
      const savedStatused: ReservationStatus[] = [];
      mockRepository.saveReservation.mockImplementation(async (reservation) => {
        savedStatused.push(reservation.status);
      });

      //3. Provider reserve 호출
      let completeReserve!: (result: ReservationProviderResponseDto) => void;
      mockProviderService.reserve.mockImplementation(
        () =>
          new Promise<ReservationProviderResponseDto>((resolve) => {
            completeReserve = resolve;
          }),
      );

      // when
      const firstRequest = reservationService.createReservation(request);
      const secondRequest = reservationService.createReservation(request);

      await vi.waitFor(() => {
        expect(mockProviderService.reserve).toHaveBeenCalledTimes(1);
      });

      expect(savedStatused).toEqual([ReservationStatus.PENDING]);
      completeReserve({ reservationId: 'res_001' });

      const [firstResult, secondResult] = await Promise.all([
        firstRequest,
        secondRequest,
      ]);

      // then
      expect(mockProviderService.reserve).toHaveBeenCalledTimes(1);
      expect(firstResult.isCreated).toBe(true);
      expect(secondResult.isCreated).toBe(false);
      expect(firstResult.reservation).toBe(secondResult.reservation);
      expect(firstResult.reservation.status).toBe(ReservationStatus.CONFIRMED);
    });
  });
  describe('retry', () => {
    it('같은 requestId를 동시에 여러개 보내면 provider를 한번만 호출하고 모든 요청에 200을 반환한다.', async () => {
      // given
      const requestId = 'req_001';

      //1. 기존 예약 조회
      mockRepository.getReservation.mockResolvedValue(
        new Reservation(
          'req_001',
          'res_001',
          'user',
          '2026-08-27T10:00:00+09:00',
          '2026-08-27T11:00:00+09:00',
          ReservationStatus.FAILED,
          null,
          1,
          null,
          '2026-08-27T10:00:00+09:00',
          '2026-08-27T10:00:00+09:00',
        ),
      );

      //2. PENDING 저장 및 최종 상태 저장
      const savedStatused: ReservationStatus[] = [];
      mockRepository.saveReservation.mockImplementation(async (reservation) => {
        savedStatused.push(reservation.status);
      });

      //3. Provider reserve 호출
      let completeReserve!: (result: ReservationProviderResponseDto) => void;
      mockProviderService.reserve.mockImplementation(
        () =>
          new Promise<ReservationProviderResponseDto>((resolve) => {
            completeReserve = resolve;
          }),
      );

      // when
      const firstRequest = reservationService.retryReservation(requestId);
      const secondRequest = reservationService.retryReservation(requestId);

      await vi.waitFor(() => {
        expect(mockProviderService.reserve).toHaveBeenCalledTimes(1);
      });

      expect(savedStatused).toEqual([ReservationStatus.PENDING]);
      completeReserve({ reservationId: requestId });

      const [firstResult, secondResult] = await Promise.all([
        firstRequest,
        secondRequest,
      ]);

      // then
      expect(mockProviderService.reserve).toHaveBeenCalledTimes(1);
      expect(firstResult).toBe(secondResult);
      expect(firstResult.status).toBe(ReservationStatus.CONFIRMED);
      expect(firstResult.attemptCount).toBe(2);
      expect(secondResult.attemptCount).toBe(2);
    });
    it('예약이 없을 경우 404 Not Found를 반환한다.', async () => {
      // given
      const requestId = 'req_001';

      //1. 기존 예약 조회
      mockRepository.getReservation.mockResolvedValue(null);

      // when & then
      await expect(
        reservationService.retryReservation(requestId),
      ).rejects.toBeInstanceOf(ReservationNotFoundError);
      expect(mockProviderService.reserve).not.toBeCalled();
      expect(mockRepository.saveReservation).not.toHaveBeenCalled();
    });
    it.each([
      ReservationStatus.CONFIRMED,
      ReservationStatus.PENDING,
      ReservationStatus.REJECTED,
    ])(
      'PENDING, CONFIRMED, REJECTED 상태라면 provider를 호출하지 않고 409 Conflict를 반환한다.',
      async (status) => {
        // given
        const requestId = 'req_001';

        //1. 기존 예약 조회
        mockRepository.getReservation.mockResolvedValue(
          new Reservation(
            'req_001',
            'res_001',
            'user',
            '2026-08-27T10:00:00+09:00',
            '2026-08-27T11:00:00+09:00',
            status,
            null,
            1,
            null,
            '2026-08-27T10:00:00+09:00',
            '2026-08-27T10:00:00+09:00',
          ),
        );

        // when & then
        await expect(
          reservationService.retryReservation(requestId),
        ).rejects.toBeInstanceOf(ReservationNotRetryableError);
        expect(mockProviderService.reserve).not.toHaveBeenCalled();
        expect(mockRepository.saveReservation).not.toHaveBeenCalled();
      },
    );
  });
});
