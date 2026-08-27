import { FareInput, FareStrategy, roundMoney } from './FareStrategy';
import { StandardFareStrategy } from './StandardFareStrategy';

export class SurgeFareStrategy implements FareStrategy {
  constructor(private readonly standard = new StandardFareStrategy(), private readonly defaultMultiplier = 1.5) {}

  calculate(input: FareInput): number {
    const multiplier = input.surgeMultiplier ?? this.defaultMultiplier;
    if (multiplier < 1) throw new Error('Surge multiplier must be at least 1.');
    return roundMoney(this.standard.calculate(input) * multiplier);
  }
}
