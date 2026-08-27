import { NodeJsonDbService } from 'src/common/db/node-json-db/node-json-db.service';
import { CreateReservationRequestDto } from './dto/create-reservation.request.dto';
import { Inject } from '@nestjs/common';

export class ReservationRepository {
  constructor(
    @Inject(NodeJsonDbService) private readonly dbService: NodeJsonDbService,
  ) {}

  async saveReservation(request: CreateReservationRequestDto) {}
}
