import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const result = db.dailyReset();
  return NextResponse.json({
    success: true,
    ...result
  });
}
