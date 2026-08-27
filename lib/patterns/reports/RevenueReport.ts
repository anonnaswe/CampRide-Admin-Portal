import { GeneratedReport, ReportGenerator, RideReportRow } from './ReportGenerator';

export class RevenueReport implements ReportGenerator {
  generate(rides: RideReportRow[]): GeneratedReport {
    const completed = rides.filter((r) => r.status === 'completed');
    const revenue = completed.reduce((sum, ride) => sum + Number(ride.fare || 0), 0);
    return { type: 'revenue', title: 'Revenue Report', summary: { completedRides: completed.length, totalRevenue: Math.round(revenue * 100) / 100 } };
  }
}
