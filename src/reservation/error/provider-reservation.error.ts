import { ERROR_MSG } from 'src/common/constants/message';
import { ReservationStatus } from '../entity/reservation.entity';
import {
  HttpNetworkError,
  HttpResponseError,
  HttpTimeoutError,
} from 'src/common/http/http.error';

export enum LastErrorCode {
  PROVIDER_REJECTED = 'PROVIDER_REJECTED',
  PROVIDER_HTTP_ERROR = 'PROVIDER_HTTP_ERROR',
  PROVIDER_TIMEOUT = 'PROVIDER_TIMEOUT',
  PROVIDER_NETWORK_ERROR = 'PROVIDER_NETWORK_ERROR',
  INVALID_PROVIDER_RESPONSE = 'INVALID_PROVIDER_RESPONSE',
}

export const PROVIDER_ERROR = {
  PROVIDER_REJECTED: {
    reservationStatus: ReservationStatus.REJECTED,
    message: ERROR_MSG.PROVIDER_REJECTED,
  },
  PROVIDER_HTTP_ERROR: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_HTTP_ERROR,
  },
  PROVIDER_TIMEOUT: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_TIMEOUT,
  },
  PROVIDER_NETWORK_ERROR: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.PROVIDER_NETWORK_ERROR,
  },
  INVALID_PROVIDER_RESPONSE: {
    reservationStatus: ReservationStatus.FAILED,
    message: ERROR_MSG.INVALID_PROVIDER_RESPONSE,
  },
} as const;

export class ProviderError extends Error {
  public readonly reservationStatus: ReservationStatus;
  constructor(
    public readonly code: LastErrorCode,
    public readonly providerStatus: number | null,
  ) {
    const { reservationStatus, message } = PROVIDER_ERROR[code];

    super(message);
    this.providerStatus = providerStatus;
    this.reservationStatus = reservationStatus;
  }
}

export function toProviderError(error: unknown): ProviderError {
  if (error instanceof HttpTimeoutError) {
    throw new ProviderError(LastErrorCode.PROVIDER_TIMEOUT, null);
  }

  if (error instanceof HttpNetworkError) {
    throw new ProviderError(LastErrorCode.PROVIDER_NETWORK_ERROR, null);
  }

  if (error instanceof HttpResponseError) {
    if (error.status === 409) {
      throw new ProviderError(LastErrorCode.PROVIDER_REJECTED, error.status);
    }

    throw new ProviderError(LastErrorCode.PROVIDER_HTTP_ERROR, error.status);
  }

  throw error;
}
