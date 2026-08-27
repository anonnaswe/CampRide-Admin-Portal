export type RideReportRow = {
  id: number;
  driver_id?: string | null;
  fare: number;
  status: string;
  created_at: string;
};

export type GeneratedReport = {
  type: string;
  title: string;
  summary: Record<string, number | string>;
};

export interface ReportGenerator {
  generate(rides: RideReportRow[]): GeneratedReport;
}
