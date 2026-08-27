import { createClient, SupabaseClient } from '@supabase/supabase-js';

/** Singleton: exactly one Supabase client is reused throughout the application. */
export class SupabaseClientSingleton {
  private static instance: SupabaseClient | null = null;

  private constructor() {}

  static getInstance(): SupabaseClient {
    if (!SupabaseClientSingleton.instance) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) throw new Error('Supabase environment variables are missing.');
      SupabaseClientSingleton.instance = createClient(url, key);
    }
    return SupabaseClientSingleton.instance;
  }

  /** Test helper; production code should not need this. */
  static resetForTests(): void {
    SupabaseClientSingleton.instance = null;
  }
}

export const getSupabaseClient = () => SupabaseClientSingleton.getInstance();
