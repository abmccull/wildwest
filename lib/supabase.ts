import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../supabase/types/database.types';

function getPublicSupabaseConfig(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return { url, publishableKey };
}

let browserClient: SupabaseClient<Database> | null = null;

function getBrowserClient(): SupabaseClient<Database> {
  if (!browserClient) {
    const { url, publishableKey } = getPublicSupabaseConfig();
    browserClient = createClient<Database>(url, publishableKey);
  }
  return browserClient;
}

// Client-side Supabase client (for frontend components)
export const createClientComponentClient = () => {
  return getBrowserClient();
};

// Service role client (for admin operations, bypasses RLS)
// This should only be used in API routes or server-side code
export const createServiceClient = () => {
  const { url } = getPublicSupabaseConfig();
  const supabaseSecretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseSecretKey) {
    throw new Error('Missing SUPABASE_SECRET_KEY environment variable');
  }

  return createClient<Database>(url, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

// Standard client for API routes (respects RLS). Created lazily so importing
// types from this module does not crash when env vars are absent.
export const supabase: SupabaseClient<Database> = new Proxy({} as SupabaseClient<Database>, {
  get(_target, prop, receiver) {
    const client = getBrowserClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

// Export types for easier usage
export type { Database } from '../supabase/types/database.types';
export type {
  Service,
  City,
  Lead,
  Booking,
  Attachment,
  Job,
  ChatSession,
  LeadInsert,
  BookingInsert,
  AttachmentInsert,
} from '../supabase/types/database.types';
