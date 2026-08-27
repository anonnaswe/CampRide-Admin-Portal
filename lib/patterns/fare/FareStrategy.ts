export type FareInput = {
  distanceKm: number;
  waitingMinutes?: number;
  serviceCharge?: number;
  surgeMultiplier?: number;
};

export interface FareStrategy {
  calculate(input: FareInput): number;
}

export const roundMoney = (value: number) => Math.round(value * 100) / 100;
