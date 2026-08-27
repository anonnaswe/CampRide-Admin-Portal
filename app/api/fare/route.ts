import { NextResponse } from 'next/server';
import { FareCalculator } from '@/lib/patterns/fare/FareCalculator';
import { StandardFareStrategy } from '@/lib/patterns/fare/StandardFareStrategy';
import { SurgeFareStrategy } from '@/lib/patterns/fare/SurgeFareStrategy';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const strategy = body.type === 'surge' ? new SurgeFareStrategy() : new StandardFareStrategy();
    const calculator = new FareCalculator(strategy);
    const fare = calculator.calculate({
      distanceKm: Number(body.distanceKm),
      waitingMinutes: Number(body.waitingMinutes ?? 0),
      serviceCharge: body.serviceCharge === undefined ? undefined : Number(body.serviceCharge),
      surgeMultiplier: body.surgeMultiplier === undefined ? undefined : Number(body.surgeMultiplier),
    });
    return NextResponse.json({ fare });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not calculate fare.' }, { status: 400 });
  }
}
