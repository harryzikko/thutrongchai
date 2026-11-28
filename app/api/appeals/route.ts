import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { deviceId, reason } = body;

  if (!deviceId || !reason) {
    return NextResponse.json({ error: 'Thiếu deviceId hoặc lý do khiếu nại' }, { status: 400 });
  }

  const appeal = db.submitAppeal(deviceId, reason);
  return NextResponse.json({
    success: true,
    message: 'Đơn khiếu nại của bạn đã được ghi nhận. Ban quản trị sẽ rà soát sớm nhất có thể.',
    appeal
  });
}
