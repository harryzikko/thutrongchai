import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const deviceId = searchParams.get('deviceId');

  if (!deviceId) {
    return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
  }

  const dev = db.getOrCreateDevice(deviceId);
  const lockStatus = db.checkDeviceLock(deviceId);

  return NextResponse.json({
    device: dev,
    ...lockStatus
  });
}
