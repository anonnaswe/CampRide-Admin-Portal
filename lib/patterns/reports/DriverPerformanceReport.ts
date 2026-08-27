import { GeneratedReport, ReportGenerator, RideReportRow } from './ReportGenerator';

export class DriverPerformanceReport implements ReportGenerator {
  generate(rides: RideReportRow[]): GeneratedReport {
    const completed = rides.filter((r) => r.status === 'completed' && r.driver_id);
    const counts = new Map<string, number>();
    completed.forEach((r) => counts.set(r.driver_id!, (counts.get(r.driver_id!) ?? 0) + 1));
    const [topDriverId = 'N/A', topDriverCompletedRides = 0] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    return { type: 'driver_performance', title: 'Driver Performance Report', summary: { activeDrivers: counts.size, topDriverId, topDriverCompletedRides } };
  }
}
