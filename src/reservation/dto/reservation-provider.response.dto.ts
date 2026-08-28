import { IsNotEmpty, IsString } from 'class-validator';
import { Reservation } from '../entity/reservation.entity';

export class ReservationProviderResponseDto {
  @IsString()
  @IsNotEmpty()
  reservationId!: string;
}
export class CreateReservationResponseDto {
  reservation!: Reservation;
  isCreated!: boolean;
}
