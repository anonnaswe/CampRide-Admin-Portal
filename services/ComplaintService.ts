import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabaseClient';

export type ComplaintStatus = 'pending' | 'resolved';
export type Complaint = { id: number; user_id: string | null; title: string; description: string; status: ComplaintStatus; created_at: string };
export type ComplaintProfile = { id: string; name: string; email: string; role: string };
export type NewComplaint = Omit<Complaint, 'id' | 'created_at'>;

export class ComplaintService {
  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  async getAllComplaints(): Promise<Complaint[]> {
    const { data, error } = await this.client.from('complaints').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Complaint[];
  }

  async getEligibleProfiles(): Promise<ComplaintProfile[]> {
    const { data, error } = await this.client.from('profiles').select('id,name,email,role').neq('role', 'admin').order('name');
    if (error) throw new Error(error.message);
    return (data ?? []) as ComplaintProfile[];
  }

  async createComplaint(complaint: NewComplaint): Promise<void> {
    if (!complaint.user_id) throw new Error('A complaint must belong to a user.');
    const { error } = await this.client.from('complaints').insert(complaint);
    if (error) throw new Error(error.message);
  }

  async updateStatus(id: number, status: ComplaintStatus): Promise<void> {
    const { error } = await this.client.from('complaints').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
  }
}
