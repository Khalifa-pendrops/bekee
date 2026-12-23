import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      service: 'arubekee-collection',
      supabaseConfigured: isSupabaseConfigured,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
