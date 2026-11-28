import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TOPICS, MOODS } from '@/lib/constants';
import { MoodType, TopicType } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const deviceId = searchParams.get('deviceId');
  const topic = searchParams.get('topic') || undefined;

  if (action === 'count') {
    return NextResponse.json({
      activeCount: db.getActiveDriftBottlesCount()
    });
  }

  if (action === 'fish') {
    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    const { isLocked, reason } = db.checkDeviceLock(deviceId);
    if (isLocked) {
      return NextResponse.json({ error: reason, isLocked: true }, { status: 403 });
    }

    const bottle = db.fishBottle(deviceId, topic);
    if (!bottle) {
      return NextResponse.json({
        bottle: null,
        message: 'Hiện không có chai nào phù hợp ngoài khơi xa. Hãy quay lại sau nhé 🌊'
      });
    }

    return NextResponse.json({ bottle });
  }

  return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { authorDevice, text, topic, mood, allowShare, mode } = body;

    if (!authorDevice || !text || !topic || !mood) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ nội dung, chủ đề và tâm trạng' },
        { status: 400 }
      );
    }

    if (!TOPICS.includes(topic as TopicType)) {
      return NextResponse.json({ error: 'Chủ đề không hợp lệ' }, { status: 400 });
    }

    if (!MOODS.some(m => m.label === mood)) {
      return NextResponse.json({ error: 'Tâm trạng không hợp lệ' }, { status: 400 });
    }

    if (text.trim().length > 800) {
      return NextResponse.json({ error: 'Nội dung tối đa 800 ký tự' }, { status: 400 });
    }

    const bottle = db.createBottle({
      authorDevice,
      text,
      topic: topic as TopicType,
      mood: mood as MoodType,
      allowShare: !!allowShare,
      mode: mode || 'normal'
    });

    return NextResponse.json({ bottle }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi xử lý tạo chai thư' },
      { status: 400 }
    );
  }
}
