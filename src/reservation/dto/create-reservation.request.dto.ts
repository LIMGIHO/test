import { IsISO8601, IsNotEmpty, IsString, Validate } from 'class-validator';
import { ReservationPeriodConstraint } from './validation/reservation-period.constraint';
import { ERROR_MSG } from 'src/common/constants/message';

export class CreateReservationRequestDto {
  @IsString()
  @IsNotEmpty({ message: ERROR_MSG.REQUESTID_NOT_EMPTY })
  requestId!: string;

  @IsString()
  @IsNotEmpty({ message: ERROR_MSG.RESOURCEID_NOT_EMPTY })
  resourceId!: string;

  @IsString()
  @IsNotEmpty({ message: ERROR_MSG.USERID_NOT_EMPTY })
  userId!: string;

  @IsISO8601({}, { message: ERROR_MSG.STARTSAT_MUST_ISO8601 })
  @IsNotEmpty({ message: ERROR_MSG.STARTSAT_NOT_EMPTY })
  startsAt!: string;

  @IsISO8601({}, { message: ERROR_MSG.ENDSAT_MUST_ISO8601 })
  @IsNotEmpty({ message: ERROR_MSG.ENDSAT_NOT_EMPTY })
  @Validate(ReservationPeriodConstraint)
  endsAt!: string;
}
