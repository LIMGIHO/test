import { ReservationStatus } from 'src/reservation/entity/reservation.entity';

export const ERROR_MSG = {
  RESERVATION_PERIOD_INVALID: '예약 종료 시간은 시작 시간보다 이후여야 합니다.',
  RESERVATION_NOT_FOUND: (requestId: string) =>
    `RequestId: ${requestId}(을)를 찾을수 없습니다.`,
  RESERVATION_NOT_RETRYABLE: (status: ReservationStatus) =>
    `Failed 상태의 예약만 재시도할 수 있습니다.(현재: ${status})`,

  PROVIDER_REJECTED: 'PROVIDER_REJECTED',
  PROVIDER_HTTP_ERROR: 'PROVIDER_HTTP_ERROR',
  PROVIDER_TIMEOUT: 'PROVIDER_TIMEOUT',
  PROVIDER_NETWORK_ERROR: 'PROVIDER_NETWORK_ERROR',
  INVALID_PROVIDER_RESPONSE: 'INVALID_PROVIDER_RESPONSE',

  REQUESTID_NOT_EMPTY: 'ReqeustId는 필수입니다.',
  RESOURCEID_NOT_EMPTY: 'ResourceId는 필수입니다.',
  USERID_NOT_EMPTY: 'UserId는 필수입니다.',
  STARTSAT_NOT_EMPTY: 'StartsAt는 필수입니다.',
  ENDSAT_NOT_EMPTY: 'EndsAt는 필수입니다.',
  STARTSAT_MUST_ISO8601: '예약 시작 시간은 유효한 ISO 8601 형식이어야 합니다.',
  ENDSAT_MUST_ISO8601: '예약 종료 시간은 유효한 ISO 8601 형식이어야 합니다.',
};
