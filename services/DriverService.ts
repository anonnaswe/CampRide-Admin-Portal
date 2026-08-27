import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabaseClient';

export type KycStatus = 'pending' | 'approved' | 'rejected';
export type DriverKycRow = { id: number; status: KycStatus; document_url: string; profiles?: { name?: string; email?: string } | null };

export class DriverService {
  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  async getKycRequests(status: KycStatus | 'all' = 'pending'): Promise<DriverKycRow[]> {
    let query = this.client.from('driver_kyc').select('id, status, document_url, profiles(name, email)');
    if (status !== 'all') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as DriverKycRow[];
  }

  async reviewKyc(id: number, status: Exclude<KycStatus, 'pending'>): Promise<void> {
    const { error } = await this.client.from('driver_kyc').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
  }
}
