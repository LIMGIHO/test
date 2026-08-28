import { IsISO8601, IsNotEmpty, IsString, Validate } from 'class-validator';
import { ReservationPeriodConstraint } from './validation/reservation-period.constraint';

export class ReservationProviderRequestDto {
  @IsString()
  @IsNotEmpty()
  requestId!: string;

  @IsString()
  @IsNotEmpty()
  resourceId!: string;

  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsISO8601()
  @IsNotEmpty()
  startsAt!: string;

  @IsISO8601()
  @IsNotEmpty()
  @Validate(ReservationPeriodConstraint)
  endsAt!: string;
}
