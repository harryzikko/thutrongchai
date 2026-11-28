import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { MOODS } from '@/lib/constants';
import { MoodType } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const range = searchParams.get('range');
  const deviceId = searchParams.get('deviceId');

  if (action === 'week' || range === 'week') {
    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }
    const weeklyData = db.getWeeklyMoodHistory(deviceId);
    return NextResponse.json(weeklyData);
  }

  const mood = searchParams.get('mood') as MoodType | null;

  if (!mood || !MOODS.some(m => m.label === mood)) {
    return NextResponse.json({ error: 'Tâm trạng không hợp lệ' }, { status: 400 });
  }

  const stats = db.getMoodStats(mood);
  return NextResponse.json(stats);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { deviceId, mood } = body;

  if (!deviceId || !mood) {
    return NextResponse.json({ error: 'Thiếu deviceId hoặc mood' }, { status: 400 });
  }

  if (!MOODS.some(m => m.label === mood)) {
    return NextResponse.json({ error: 'Tâm trạng không hợp lệ' }, { status: 400 });
  }

  const result = db.recordDailyMood(deviceId, mood as MoodType);
  return NextResponse.json(result);
}
