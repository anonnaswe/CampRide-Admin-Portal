// Backward-compatible export. New code should prefer services/facade instead of raw queries.
import { getSupabaseClient } from './supabaseClient';
export const supabase = getSupabaseClient();
