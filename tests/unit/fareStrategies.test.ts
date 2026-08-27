import { FareCalculator } from '@/lib/patterns/fare/FareCalculator';
import { StandardFareStrategy } from '@/lib/patterns/fare/StandardFareStrategy';
import { SurgeFareStrategy } from '@/lib/patterns/fare/SurgeFareStrategy';

describe('Fare Strategy pattern', () => {
  test.each([
    [0, 0, 60],
    [5, 0, 160],
    [10, 5, 270],
    [2.5, 10, 130],
  ])('standard fare for %s km and %s waiting minutes = %s', (distanceKm, waitingMinutes, expected) => {
    const calculator = new FareCalculator(new StandardFareStrategy());
    expect(calculator.calculate({ distanceKm, waitingMinutes })).toBe(expected);
  });

  it('switches strategy at runtime and applies surge', () => {
    const calculator = new FareCalculator(new StandardFareStrategy());
    expect(calculator.calculate({ distanceKm: 5 })).toBe(160);
    calculator.setStrategy(new SurgeFareStrategy());
    expect(calculator.calculate({ distanceKm: 5, surgeMultiplier: 2 })).toBe(320);
  });

  test.each([
    [{ distanceKm: -1 }, 'Distance and waiting time cannot be negative.'],
    [{ distanceKm: 1, waitingMinutes: -2 }, 'Distance and waiting time cannot be negative.'],
  ])('rejects invalid standard fare input', (input, message) => {
    expect(() => new StandardFareStrategy().calculate(input)).toThrow(message);
  });

  it('rejects a surge multiplier below one', () => {
    expect(() => new SurgeFareStrategy().calculate({ distanceKm: 2, surgeMultiplier: 0.8 })).toThrow('Surge multiplier must be at least 1.');
  });
});
