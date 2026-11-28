import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get('deviceId');

    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    const bottles = db.getTimedBottles(deviceId);
    return NextResponse.json({ bottles });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi lấy danh sách chai hẹn giờ' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, deviceId, recoveryCode, bottleId, reflectionResponse } = body;

    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    // Action 1: Restore bottle onto current device via 8-character recovery code
    if (action === 'restore') {
      if (!recoveryCode) {
        return NextResponse.json(
          { error: 'Vui lòng nhập mã khôi phục 8 ký tự' },
          { status: 400 }
        );
      }

      const bottle = db.restoreTimedBottle(deviceId, recoveryCode);
      return NextResponse.json({
        success: true,
        message: 'Khôi phục chai hẹn giờ thành công',
        bottle
      });
    }

    // Action 2: Open timed bottle upon reaching due date
    if (action === 'open') {
      if (!bottleId) {
        return NextResponse.json({ error: 'Thiếu bottleId' }, { status: 400 });
      }

      const bottle = db.openTimedBottle({
        bottleId,
        deviceId,
        reflectionResponse
      });

      return NextResponse.json({
        success: true,
        message: 'Đã mở chai hẹn giờ',
        bottle
      });
    }

    return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi xử lý chai hẹn giờ' },
      { status: 400 }
    );
  }
}
