import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  let supabase_reachable: boolean | null = null;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const { error } = await supabase
        .from('organizations')
        .select('id')
        .limit(1)
        .abortSignal(controller.signal);
      clearTimeout(timeout);
      supabase_reachable = !error;
    } catch {
      supabase_reachable = false;
    }
  }

  return NextResponse.json({
    status: 'ok',
    version: process.env.NEXT_PUBLIC_APP_VERSION || 'dev',
    commit: process.env.COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA,
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    supabase_configured: isSupabaseConfigured(),
    ...(supabase_reachable !== null && { supabase_reachable }),
  });
}
