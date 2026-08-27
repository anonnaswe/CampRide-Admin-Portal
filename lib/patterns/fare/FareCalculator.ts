import { FareInput, FareStrategy } from './FareStrategy';

export class FareCalculator {
  constructor(private strategy: FareStrategy) {}
  setStrategy(strategy: FareStrategy): void { this.strategy = strategy; }
  calculate(input: FareInput): number { return this.strategy.calculate(input); }
}
