import { isValidReservationPeriod } from '../rule/reservation-period.rule';
import { InvalidReservationPeriodError } from '../error/reservation.error';
import { LastErrorCode } from '../error/provider-reservation.error';

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
}

type ReservationError = {
  code: LastErrorCode;
  message: string;
  providerStatus: number | null;
} | null;

export class Reservation {
  requestId: string;
  resourceId: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  status: ReservationStatus;
  providerReservationId: string | null;
  attemptCount: number;
  lastError: ReservationError;
  createdAt: string;
  updatedAt: string;

  constructor(
    requestId: string,
    resourceId: string,
    userId: string,
    startsAt: string,
    endsAt: string,
    status: ReservationStatus,
    providerReservationId: string | null,
    attemptCount: number,
    lastError: ReservationError | null,
    createdAt: string,
    updatedAt: string,
  ) {
    if (!isValidReservationPeriod(startsAt, endsAt)) {
      throw new InvalidReservationPeriodError();
    }

    this.requestId = requestId;
    this.resourceId = resourceId;
    this.userId = userId;
    this.startsAt = startsAt;
    this.endsAt = endsAt;
    this.status = status;
    this.providerReservationId = providerReservationId;
    this.attemptCount = attemptCount;
    this.lastError = lastError;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  fail(status: ReservationStatus, lastError: ReservationError) {
    this.status = status;
    this.lastError = lastError;
    this.updatedAt = new Date().toISOString();
  }

  confirm(reservationId: string) {
    this.status = ReservationStatus.CONFIRMED;
    this.lastError = null;
    this.providerReservationId = reservationId;
    this.updatedAt = new Date().toISOString();
  }

  retry() {
    this.status = ReservationStatus.PENDING;
    this.attemptCount++;
    this.lastError = null;
    this.updatedAt = new Date().toISOString();
  }
}
