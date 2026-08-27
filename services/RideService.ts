import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabaseClient';

export type RideStatus = 'requested' | 'active' | 'completed' | 'cancelled';
export type Ride = {
  id: number;
  passenger_id: string | null;
  driver_id: string | null;
  pickup_location: string;
  drop_location: string;
  status: RideStatus;
  fare: number;
  created_at: string;
};
export type RideProfile = { id: string; name: string; email: string; role: 'passenger' | 'driver' | 'admin' };
export type NewRide = Omit<Ride, 'id' | 'created_at'>;

export class RideService {
  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  async getAllRides(): Promise<Ride[]> {
    const { data, error } = await this.client.from('rides').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Ride[];
  }

  async getRideProfiles(): Promise<RideProfile[]> {
    const { data, error } = await this.client.from('profiles').select('id,name,email,role').in('role', ['passenger', 'driver']);
    if (error) throw new Error(error.message);
    return (data ?? []) as RideProfile[];
  }

  async createRide(ride: NewRide): Promise<void> {
    if (!ride.passenger_id || !ride.driver_id) throw new Error('Passenger and driver are required.');
    if (ride.fare < 0) throw new Error('Fare cannot be negative.');
    const { error } = await this.client.from('rides').insert(ride);
    if (error) throw new Error(error.message);
  }

  async updateStatus(id: number, status: RideStatus): Promise<void> {
    const { error } = await this.client.from('rides').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
  }
}
