import { NextResponse } from 'next/server';
import { ReportFactory, ReportType } from '@/lib/patterns/reports/ReportFactory';
import type { RideReportRow } from '@/lib/patterns/reports/ReportGenerator';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { type: ReportType; rides: RideReportRow[] };
    const generator = ReportFactory.create(body.type);
    return NextResponse.json(generator.generate(body.rides ?? []));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not generate report.' }, { status: 400 });
  }
}
