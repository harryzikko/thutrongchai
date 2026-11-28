import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get('deviceId');

    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    const weeklyMood = db.getWeeklyMoodHistory(deviceId);
    const warmReplies = db.getWarmRepliesReceived(deviceId);
    const stats = db.getJournalSummary(deviceId);
    const myBottles = db.getDockedJourneyBottles(deviceId);

    return NextResponse.json({
      weeklyMood,
      warmReplies,
      stats,
      myBottles
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi tải nhật ký' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, replyId } = body;

    if (action === 'thank') {
      if (!replyId) {
        return NextResponse.json({ error: 'Thiếu replyId' }, { status: 400 });
      }
      db.thankWarmReply(replyId);
      return NextResponse.json({ success: true, message: 'Đã gửi trao lời cảm ơn ấm áp' });
    }

    return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi xử lý yêu cầu' }, { status: 500 });
  }
}
