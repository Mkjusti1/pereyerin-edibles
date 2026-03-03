import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  // Changed function name
  return createBrowserClient(
    // Fixed typo: removed extra "er"
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
