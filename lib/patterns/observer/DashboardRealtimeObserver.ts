import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../../supabaseClient';

export type DashboardChangeListener = () => void;

/** Observer: subscribers are notified whenever dashboard-relevant tables change. */
export class DashboardRealtimeObserver {
  private listeners = new Set<DashboardChangeListener>();
  private channel: RealtimeChannel | null = null;

  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  subscribe(listener: DashboardChangeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  start(): void {
    if (this.channel) return;
    let channel = this.client.channel('dashboard-realtime');
    for (const table of ['rides', 'driver_kyc', 'complaints'] as const) {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => this.notify());
    }
    this.channel = channel.subscribe();
  }

  stop(): void {
    if (!this.channel) return;
    void this.client.removeChannel(this.channel);
    this.channel = null;
  }

  private notify(): void { this.listeners.forEach((listener) => listener()); }
}
