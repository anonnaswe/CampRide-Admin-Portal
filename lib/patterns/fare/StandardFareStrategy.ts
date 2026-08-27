import { FareInput, FareStrategy, roundMoney } from './FareStrategy';

export class StandardFareStrategy implements FareStrategy {
  constructor(
    private readonly baseFare = 50,
    private readonly perKmFare = 20,
    private readonly waitingChargePerMinute = 2,
    private readonly defaultServiceCharge = 10,
  ) {}

  calculate(input: FareInput): number {
    if (input.distanceKm < 0 || (input.waitingMinutes ?? 0) < 0) {
      throw new Error('Distance and waiting time cannot be negative.');
    }
    const waiting = input.waitingMinutes ?? 0;
    const service = input.serviceCharge ?? this.defaultServiceCharge;
    return roundMoney(this.baseFare + input.distanceKm * this.perKmFare + waiting * this.waitingChargePerMinute + service);
  }
}
