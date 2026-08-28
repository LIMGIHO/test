import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { CreateReservationRequestDto } from '../create-reservation.request.dto';
import { ERROR_MSG } from 'src/common/constants/message';
import { isValidReservationPeriod } from 'src/reservation/rule/reservation-period.rule';

@ValidatorConstraint({
  name: 'reservationPeriod',
  async: false,
})
export class ReservationPeriodConstraint implements ValidatorConstraintInterface {
  validate(
    value: string,
    args?: ValidationArguments,
  ): Promise<boolean> | boolean {
    const dto = args?.object as CreateReservationRequestDto;

    return isValidReservationPeriod(dto.startsAt, dto.endsAt);
  }
  defaultMessage?(validationArguments?: ValidationArguments): string {
    return ERROR_MSG.RESERVATION_PERIOD_INVALID;
  }
}
