export function isValidReservationPeriod(
  startsAt: string,
  endsAt: string,
): boolean {
  return new Date(startsAt).getTime() < new Date(endsAt).getTime();
}
