import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabaseClient';

export type AdminProfile = { id: string; name: string; email: string };

export class AuthService {
  constructor(private readonly client: SupabaseClient = getSupabaseClient()) {}

  async signInAdmin(email: string, password: string): Promise<void> {
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    const userId = data.user?.id;
    if (!userId) throw new Error('No authenticated user returned.');
    const { data: profile, error: profileError } = await this.client.from('profiles').select('role,status').eq('id', userId).single();
    if (profileError) throw new Error(profileError.message);
    if (profile?.role !== 'admin' || profile?.status !== 'active') {
      await this.client.auth.signOut();
      throw new Error('Unauthorized access. Active admins only.');
    }
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async getCurrentAdminProfile(): Promise<AdminProfile | null> {
    const { data: { user }, error } = await this.client.auth.getUser();
    if (error) throw new Error(error.message);
    if (!user) return null;
    const { data, error: profileError } = await this.client.from('profiles').select('name').eq('id', user.id).single();
    if (profileError) throw new Error(profileError.message);
    return { id: user.id, name: data?.name || 'Admin User', email: user.email || '' };
  }

  async updateProfileName(name: string): Promise<void> {
    const { data: { user }, error } = await this.client.auth.getUser();
    if (error) throw new Error(error.message);
    if (!user) throw new Error('Could not find the signed-in user.');
    const result = await this.client.from('profiles').update({ name }).eq('id', user.id);
    if (result.error) throw new Error(result.error.message);
  }

  async updatePassword(password: string): Promise<void> {
    if (password.length < 6) throw new Error('Password must contain at least 6 characters.');
    const { error } = await this.client.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }
}
