import { NodeJsonDbService } from 'src/common/db/node-json-db/node-json-db.service';
import { Inject } from '@nestjs/common';
import { Reservation } from './entity/reservation.entity';

export class ReservationRepository {
  constructor(
    @Inject(NodeJsonDbService) private readonly dbService: NodeJsonDbService,
  ) {}

  async saveReservation(reservation: Reservation): Promise<void> {
    await this.dbService.set(
      `/reservation/${reservation.requestId}`,
      reservation,
    );
  }

  async getReservation(requestId: string): Promise<Reservation | null> {
    const result = (await this.dbService.get(
      `/reservation/${requestId}`,
    )) as Reservation;

    if (!result) {
      return null;
    }

    return new Reservation(
      result.requestId,
      result.resourceId,
      result.userId,
      result.startsAt,
      result.endsAt,
      result.status,
      result.providerReservationId,
      result.attemptCount,
      result.lastError,
      result.createdAt,
      result.updatedAt,
    );
  }
}
