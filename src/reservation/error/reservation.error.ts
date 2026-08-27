import { BadRequestException } from '@nestjs/common';
import { ERROR_MSG } from 'src/common/constants/message';

export class InvalidReservationPeriodError extends BadRequestException {
  constructor() {
    super(ERROR_MSG.RESERVATION_PERIOD_INVALID);
  }
}
