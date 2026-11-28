import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const bottle = db.getBottleById(params.id);
  if (!bottle) {
    return NextResponse.json({ error: 'Không tìm thấy chai thư' }, { status: 404 });
  }
  return NextResponse.json({ bottle });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const { action, reporterDevice, reason } = body;

  if (action === 'heart') {
    const updated = db.heartBottle(params.id);
    if (!updated) {
      return NextResponse.json({ error: 'Không tìm thấy chai thư' }, { status: 404 });
    }
    return NextResponse.json({ bottle: updated });
  }

  if (action === 'report') {
    if (!reporterDevice || !reason) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp thiết bị báo cáo và lý do' },
        { status: 400 }
      );
    }
    const res = db.reportBottle(params.id, reporterDevice, reason);
    if (!res.success) {
      return NextResponse.json({ error: 'Không thể báo cáo chai này' }, { status: 400 });
    }
    return NextResponse.json({
      success: true,
      message: 'Cảm ơn bạn. Chai này đã được giữ lại để ban quản trị xem xét.'
    });
  }

  return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
}
