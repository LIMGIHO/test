import { IsNotEmpty, IsString } from 'class-validator';

export class ReservationProviderResponseDto {
  @IsString()
  @IsNotEmpty()
  reservationId!: string;
}
