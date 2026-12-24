import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Called once a day by a Vercel Cron Job (see vercel.json).
// Supabase pauses free-tier projects after ~7 days without activity,
// which takes the booking calendar offline. A tiny daily query prevents that.
export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (!url.startsWith('http') || !key) {
    return NextResponse.json(
      { ok: false, error: 'Supabase environment variables are not configured' },
      { status: 503 }
    );
  }

  try {
    const supabase = createClient(url, key);
    const { error } = await supabase.from('availability_slots').select('id').limit(1);
    if (error) throw error;

    return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() });
  } catch (error) {
    console.error('[KEEP-ALIVE] Supabase ping failed:', error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
