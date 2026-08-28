import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateReservationRequestDto } from '../dto/create-reservation.request.dto';
import { ReservationProviderService } from '../reservation.provider.service';
import { ReservationProviderResponseDto } from '../dto/reservation-provider.response.dto';
import { HttpClientService } from 'src/common/http/http-client.service';
import {
  HttpNetworkError,
  HttpResponseError,
  HttpTimeoutError,
} from 'src/common/http/http.error';
import {
  LastErrorCode,
  ProviderError,
} from '../error/provider-reservation.error';
import { ReservationStatus } from '../entity/reservation.entity';

describe('ReservationService', () => {
  let providerService: ReservationProviderService;

  const mockHttpService = {
    post: vi.fn(),
  };

  beforeEach(async () => {
    process.env.PROVIDER_BASE_URL = 'http://localhost:4000';
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationProviderService,
        {
          provide: HttpClientService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    providerService = module.get<ReservationProviderService>(
      ReservationProviderService,
    );
  });

  describe('create', () => {
    it('정상처리시 2xx와 비어있지 않은 { reservationId: string }을 반환한다.', async () => {
      // given
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T11:00:00+09:00',
      };
      mockHttpService.post.mockResolvedValue({
        status: 200,
        data: {
          reservationId: 'res_001',
        },
      });
      const response: ReservationProviderResponseDto = {
        reservationId: 'res_001',
      };
      // providerService.reserve.mockResolvedValue(response);

      // when
      const result = await providerService.reserve(request);

      // then
      expect(mockHttpService.post).toHaveBeenCalledTimes(1);
      expect(mockHttpService.post).toHaveBeenCalledWith(
        'http://localhost:4000/reservations',
        request,
      );

      expect(result).toEqual(response);
      expect(result).toMatchObject(response);
    });
    it('프로바이더가 409를 반환하면 PROVIDER_REJECTED 에러를 발생시킨다.', async () => {
      // given
      const code = LastErrorCode.PROVIDER_REJECTED;
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T10:00:00+09:00',
      };
      mockHttpService.post.mockRejectedValue(new HttpResponseError(409));

      try {
        await providerService.reserve(request);
        expect.fail('에러가 발생해야 합니다.');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);

        const providerError = error as ProviderError;

        expect(providerError.code).toBe(code);
        expect(providerError.providerStatus).toBe(409);
        expect(providerError.reservationStatus).toEqual(
          ReservationStatus.REJECTED,
        );
      }
    });
    it('프로바이더가 502를 반환하면 PROVIDER_HTTP_ERROR 에러를 발생시킨다.', async () => {
      // given
      const code = LastErrorCode.PROVIDER_HTTP_ERROR;
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T10:00:00+09:00',
      };
      mockHttpService.post.mockRejectedValue(new HttpResponseError(502));

      try {
        await providerService.reserve(request);
        expect.fail('에러가 발생해야 합니다.');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);

        const providerError = error as ProviderError;

        expect(providerError.code).toBe(code);
        expect(providerError.providerStatus).toBe(502);
        expect(providerError.reservationStatus).toEqual(
          ReservationStatus.FAILED,
        );
      }
    });
    it('프로바이더가 요청제한시간이 초과되면 PROVIDER_TIMEOUT 에러를 발생시킨다.', async () => {
      // given
      const code = LastErrorCode.PROVIDER_TIMEOUT;
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T10:00:00+09:00',
      };
      mockHttpService.post.mockRejectedValue(new HttpTimeoutError());

      try {
        await providerService.reserve(request);
        expect.fail('에러가 발생해야 합니다.');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);

        const providerError = error as ProviderError;

        expect(providerError.code).toBe(code);
        expect(providerError.providerStatus).toBe(null);
        expect(providerError.reservationStatus).toEqual(
          ReservationStatus.FAILED,
        );
      }
    });
    it('프로바이더 요청 후 네트워크 에러 발생시 PROVIDER_NETWORK_ERROR 에러를 발생시킨다.', async () => {
      // given
      const code = LastErrorCode.PROVIDER_NETWORK_ERROR;
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T10:00:00+09:00',
      };
      mockHttpService.post.mockRejectedValue(new HttpNetworkError());

      try {
        await providerService.reserve(request);
        expect.fail('에러가 발생해야 합니다.');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);

        const providerError = error as ProviderError;

        expect(providerError.code).toBe(code);
        expect(providerError.providerStatus).toBe(null);
        expect(providerError.reservationStatus).toEqual(
          ReservationStatus.FAILED,
        );
      }
    });
    it('프로바이더가 정상응답이 왔지만 reservationId가 없다면 INVALID_PROVIDER_RESPONSE 에러를 발생시킨다.', async () => {
      // given
      const code = LastErrorCode.INVALID_PROVIDER_RESPONSE;
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T10:00:00+09:00',
      };
      const status = 204;
      mockHttpService.post.mockResolvedValue({
        status: status,
      });

      try {
        await providerService.reserve(request);
        expect.fail('에러가 발생해야 합니다.');
      } catch (error) {
        console.log(error);
        expect(error).toBeInstanceOf(ProviderError);

        const providerError = error as ProviderError;

        expect(providerError.code).toBe(code);
        expect(providerError.providerStatus).toBe(status);
        expect(providerError.reservationStatus).toEqual(
          ReservationStatus.FAILED,
        );
      }
    });
  });
});
