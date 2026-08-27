import { DailyRideReport } from './DailyRideReport';
import { DriverPerformanceReport } from './DriverPerformanceReport';
import { ReportGenerator } from './ReportGenerator';
import { RevenueReport } from './RevenueReport';

export type ReportType = 'daily_rides' | 'revenue' | 'driver_performance';

/** Factory Method: centralizes construction of report generator objects. */
export class ReportFactory {
  static create(type: ReportType): ReportGenerator {
    switch (type) {
      case 'daily_rides': return new DailyRideReport();
      case 'revenue': return new RevenueReport();
      case 'driver_performance': return new DriverPerformanceReport();
      default: throw new Error(`Unsupported report type: ${String(type)}`);
    }
  }
}
