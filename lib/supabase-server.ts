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

function getServiceRoleKey(): string {
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error('Missing SUPABASE_SECRET_KEY environment variable');
  }
  return serviceKey;
}

let serverClient: SupabaseClient<Database> | null = null;

function getServerClient(): SupabaseClient<Database> {
  if (!serverClient) {
    const { url, publishableKey } = getPublicSupabaseConfig();
    serverClient = createClient<Database>(url, publishableKey);
  }
  return serverClient;
}

// Server-side Supabase client (for API routes and server components)
export const createServerClient = () => {
  return getServerClient();
};

// Service role client for server operations (bypasses RLS)
export const createServerServiceClient = () => {
  const { url } = getPublicSupabaseConfig();

  return createClient<Database>(url, getServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

// Standard server client for API routes (respects RLS)
export const supabaseServer: SupabaseClient<Database> = new Proxy({} as SupabaseClient<Database>, {
  get(_target, prop, receiver) {
    const client = getServerClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

// Export types for easier usage
export type { Database } from '../supabase/types/database.types';
