import { GeneratedReport, ReportGenerator, RideReportRow } from './ReportGenerator';

export class DailyRideReport implements ReportGenerator {
  generate(rides: RideReportRow[]): GeneratedReport {
    const today = new Date().toISOString().slice(0, 10);
    const daily = rides.filter((ride) => ride.created_at.slice(0, 10) === today);
    return { type: 'daily_rides', title: 'Daily Ride Report', summary: { date: today, totalRides: daily.length, completedRides: daily.filter((r) => r.status === 'completed').length } };
  }
}
