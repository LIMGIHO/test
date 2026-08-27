import { Test, TestingModule } from '@nestjs/testing';
import { ReservationController } from '../reservation.controller';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateReservationRequestDto } from '../dto/create-reservation.request.dto';
import { ReservationService } from '../reservation.service';
import { Expose, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ERROR_MSG } from 'src/common/constants/message';

describe('ReservationController', () => {
  let controller: ReservationController;
  let reservationService: ReservationService;

  const mockReservationService = {
    createReservation: vi.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservationController],
      providers: [
        {
          provide: ReservationService,
          useValue: mockReservationService,
        },
      ],
    }).compile();

    controller = module.get<ReservationController>(ReservationController);
    reservationService = module.get<ReservationService>(ReservationService);
  });

  describe('create', () => {
    it('모든 request 값은 존재해야한다..', async () => {
      // given
      const request: CreateReservationRequestDto = {
        requestId: 'req_001',
        resourceId: 'res_001',
        userId: 'user',
        startsAt: '2026-08-27T10:00:00+09:00',
        endsAt: '2026-08-27T11:00:00+09:00',
      };
      mockReservationService.createReservation.mockResolvedValue(undefined);
      // when
      await controller.CreateReservation(request);

      // then
      expect(mockReservationService.createReservation).toHaveBeenCalledWith(
        request,
      );
    });
  });

  it('startsAt이 endsAt보다 늦으면 validation 에러를 반환한다.', async () => {
    // given
    const request = plainToInstance(CreateReservationRequestDto, {
      requestId: 'req_001',
      resourceId: 'res_001',
      userId: 'user',
      startsAt: '2026-08-27T10:00:00+09:00',
      endsAt: '2026-08-26T11:00:00+09:00',
    });
    mockReservationService.createReservation.mockResolvedValue(undefined);
    // when
    const error = await validate(request);

    // then
    expect(error.length).toBeGreaterThan(0);
    expect(error[0].constraints!.reservationPeriod).equal(
      ERROR_MSG.RESERVATION_PERIOD_INVALID,
    );
  });
});
