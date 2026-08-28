import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ERROR_MSG } from 'src/common/constants/message';
import { ReservationStatus } from '../entity/reservation.entity';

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
export class ReservationNotRetryableError extends ConflictException {
  constructor(status: ReservationStatus) {
    super(ERROR_MSG.RESERVATION_NOT_RETRYABLE(status));
  }
}
