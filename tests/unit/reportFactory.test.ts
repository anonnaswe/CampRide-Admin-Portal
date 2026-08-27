import { DailyRideReport } from '@/lib/patterns/reports/DailyRideReport';
import { DriverPerformanceReport } from '@/lib/patterns/reports/DriverPerformanceReport';
import { ReportFactory } from '@/lib/patterns/reports/ReportFactory';
import { RevenueReport } from '@/lib/patterns/reports/RevenueReport';

const today = new Date().toISOString();
const rides = [
  { id: 1, driver_id: 'd1', fare: 100, status: 'completed', created_at: today },
  { id: 2, driver_id: 'd1', fare: 150, status: 'completed', created_at: today },
  { id: 3, driver_id: 'd2', fare: 90, status: 'active', created_at: today },
];

describe('Report Factory Method pattern', () => {
  test.each([
    ['daily_rides', DailyRideReport],
    ['revenue', RevenueReport],
    ['driver_performance', DriverPerformanceReport],
  ] as const)('creates the correct %s report generator', (type, klass) => {
    expect(ReportFactory.create(type)).toBeInstanceOf(klass);
  });

  it('generates revenue summary', () => {
    expect(ReportFactory.create('revenue').generate(rides).summary).toEqual({ completedRides: 2, totalRevenue: 250 });
  });

  it('generates daily and driver performance summaries', () => {
    expect(ReportFactory.create('daily_rides').generate(rides).summary.totalRides).toBe(3);
    const performance = ReportFactory.create('driver_performance').generate(rides).summary;
    expect(performance.topDriverId).toBe('d1');
    expect(performance.topDriverCompletedRides).toBe(2);
  });

  it('handles driver performance with no completed driver rides', () => {
    const result = ReportFactory.create('driver_performance').generate([]);
    expect(result.summary.topDriverId).toBe('N/A');
  });

  it('rejects an unsupported report type', () => {
    expect(() => ReportFactory.create('unknown' as any)).toThrow('Unsupported report type');
  });
});
