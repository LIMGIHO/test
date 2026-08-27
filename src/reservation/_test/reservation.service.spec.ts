import { Test, TestingModule } from '@nestjs/testing';
import { ReservationController } from '../reservation.controller';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateReservationRequestDto } from '../dto/create-reservation.request.dto';
import { ReservationService } from '../reservation.service';
import { Expose, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ERROR_MSG } from 'src/common/constants/message';

describe('ReservationService', () => {
  let reservationService: ReservationService;

  const mockReservationService = {
    createReservation: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: ReservationService,
          useValue: mockReservationService,
        },
      ],
    }).compile();

    reservationService = module.get<ReservationService>(ReservationService);
  });

  describe('create', () => {
    it('프로바이더에서 정상처리시 예상 상태를 CONFIRMED로 바꾼다.', async () => {
      // // given
      // const request: CreateReservationRequestDto = {
      //   requestId: 'req_001',
      //   resourceId: 'res_001',
      //   userId: 'user',
      //   startsAt: '2026-08-27T10:00:00+09:00',
      //   endsAt: '2026-08-27T11:00:00+09:00',
      // };
      // mockReservationService.createReservation.mockResolvedValue(undefined);
      // // when
      // await reservationService.CreateReservation(request);
      // // then
      // expect(mockReservationService.createReservation).toHaveBeenCalledWith(
      //   request,
      // );
    });
  });
});
