import { HttpException } from '@nestjs/common';
import { ERROR_MSG } from 'src/common/constants/message';
import { ReservationStatus } from '../entity/reservation.entity';

export type LastErrorCode =
  | 'PROVIDER_REJECTED'
  | 'PROVIDER_HTTP_ERROR'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_NETWORK_ERROR'
  | 'INVALID_PROVIDER_RESPONSE';

const PROVIDER_ERROR_STATUS = {
  PROVIDER_REJECTED: {
    reservationStatus: ReservationStatus.REJECTED,
    message: ERROR_MSG.PROVIDER_REJECTED,
    httpStatus: 409,
  },
  PROVIDER_HTTP_ERROR: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_HTTP_ERROR,
    httpStatus: 502,
  },
  PROVIDER_TIMEOUT: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_TIMEOUT,
    httpStatus: 504,
  },
  PROVIDER_NETWORK_ERROR: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_NETWORK_ERROR,
    httpStatus: 503,
  },
  INVALID_PROVIDER_RESPONSE: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.INVALID_PROVIDER_RESPONSE,
    httpStatus: 424,
  },
} as const;

export class ProviderError extends HttpException {
  public readonly reservationStatus: ReservationStatus;
  constructor(public readonly code: LastErrorCode) {
    const { reservationStatus, message, httpStatus } =
      PROVIDER_ERROR_STATUS[code];

    super({ code, message, reservationStatus }, httpStatus);

    this.reservationStatus = reservationStatus;
  }
}
