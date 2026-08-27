import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ERROR_MSG } from 'src/common/constants/message';

export class InvalidReservationPeriodError extends BadRequestException {
  constructor() {
    super(ERROR_MSG.RESERVATION_PERIOD_INVALID);
  }
}

export class ReservationNotFoundError extends NotFoundException {
  constructor(requestId: string) {
    super(ERROR_MSG.RESERVATION_NOT_FOUND(requestId));
  }
}
