import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TOPICS, MOODS } from '@/lib/constants';
import { MoodType, TopicType } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const deviceId = searchParams.get('deviceId');
  const topic = searchParams.get('topic') || undefined;
  const optInSensitive = searchParams.get('optInSensitive') === 'true';

  if (action === 'count') {
    return NextResponse.json({
      activeCount: db.getActiveDriftBottlesCount()
    });
  }

  if (action === 'docked' || action === 'journey') {
    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }
    const bottles = db.getDockedJourneyBottles(deviceId);
    return NextResponse.json({ bottles });
  }

  if (action === 'fish') {
    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    const { isLocked, reason } = db.checkDeviceLock(deviceId);
    if (isLocked) {
      return NextResponse.json({ error: reason, isLocked: true }, { status: 403 });
    }

    const bottle = db.fishBottle(deviceId, topic, optInSensitive);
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
    const { authorDevice, text, topic, mood, allowFar, allowShare, mode, durationDays, nickname, openAt } = body;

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
      allowFar: !!allowFar,
      allowShare: !!allowShare,
      mode: mode || (allowFar ? 'journey' : 'normal'),
      durationDays: durationDays ? Number(durationDays) : undefined,
      openAt: openAt ? String(openAt) : undefined,
      nickname: nickname ? String(nickname).slice(0, 20) : undefined
    });

    // Check if bottle was held under Tier 1 (High risk suicide/self-harm)
    if (bottle.status === 'held' && bottle.safetyTier === 1) {
      return NextResponse.json(
        {
          success: false,
          tier: 1,
          status: 'held',
          caring: true,
          message: 'Chai này mình giữ lại, chưa thả ra biển, vì bạn xứng đáng nhận được sự đồng hành tốt hơn.',
          bottle
        },
        { status: 200 }
      );
    }

    // Tier 2: Published with sensitive flag
    if (bottle.isSensitive && bottle.safetyTier === 2) {
      return NextResponse.json(
        {
          success: true,
          tier: 2,
          status: 'drifting',
          isSensitive: true,
          tenderMessage: 'Chúng mình gửi đến bạn sự vỗ về. Hãy nhớ bạn không đơn độc.',
          bottle
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ success: true, tier: null, bottle }, { status: 201 });
  } catch (err: any) {
    // If Tier 3 violation
    const isTier3 = err.message?.includes('tiêu chuẩn an toàn');
    return NextResponse.json(
      {
        error: err.message || 'Lỗi xử lý tạo chai thư',
        tier: isTier3 ? 3 : undefined
      },
      { status: 400 }
    );
  }
}
