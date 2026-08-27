import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabaseClient';

export type DashboardStats = { totalPassengers: number; totalDrivers: number; totalRevenue: number; pendingKyc: number };

export class DashboardService {
  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  async getStats(): Promise<DashboardStats> {
    const [passengers, drivers, revenueRows, pending] = await Promise.all([
      this.client.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'passenger'),
      this.client.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'driver'),
      this.client.from('rides').select('fare').eq('status', 'completed'),
      this.client.from('driver_kyc').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);
    const error = passengers.error || drivers.error || revenueRows.error || pending.error;
    if (error) throw new Error(error.message);
    const totalRevenue = ((revenueRows.data ?? []) as Array<{ fare?: number }>).reduce((sum: number, row: { fare?: number }) => sum + Number(row.fare || 0), 0);
    return {
      totalPassengers: passengers.count ?? 0,
      totalDrivers: drivers.count ?? 0,
      totalRevenue,
      pendingKyc: pending.count ?? 0,
    };
  }
}
