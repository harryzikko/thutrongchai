import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { canGenerateShareCard, maskSensitiveData } from '@/lib/masking';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { bottleId, requesterDeviceId } = body;

  if (!bottleId || !requesterDeviceId) {
    return NextResponse.json(
      { error: 'Thiếu bottleId hoặc requesterDeviceId' },
      { status: 400 }
    );
  }

  const bottle = db.getBottleById(bottleId);
  if (!bottle) {
    return NextResponse.json({ error: 'Không tìm thấy chai thư' }, { status: 404 });
  }

  const eligibility = canGenerateShareCard(bottle, requesterDeviceId);
  if (!eligibility.allowed) {
    return NextResponse.json(
      {
        allowed: false,
        reason: eligibility.reason
      },
      { status: 403 }
    );
  }

  // Mask sensitive data (phones, emails, urls)
  const { maskedText, hasMasked } = maskSensitiveData(bottle.text);

  return NextResponse.json({
    allowed: true,
    bottleId: bottle.id,
    topic: bottle.topic,
    mood: bottle.mood,
    createdAt: bottle.createdAt,
    originalText: bottle.text,
    maskedText,
    hasMasked,
    authorDevice: bottle.authorDevice,
    allowShare: bottle.allowShare
  });
}
