import { createClient } from '@supabase/supabase-js';

// The execution environment provides process.env, so we use that to access environment variables.
// This is necessary because Vite's `import.meta.env` is not populated in this setup.
const supabaseUrl = (process as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (process as any).env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and Anon Key must be provided in environment variables prefixed with VITE_.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
