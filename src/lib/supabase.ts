'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './database.types';

export const createSupabaseClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

let supabase: ReturnType<typeof createSupabaseClient> | null = null;

export const getSupabase = () => {
    if (!supabase) {
        supabase = createSupabaseClient();
    }
    return supabase;
}
