import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get('deviceId') || undefined;

    const replies = db.getBottleReplies(params.id, deviceId);
    return NextResponse.json({ replies });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi lấy lời hồi đáp' }, { status: 400 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { authorDevice, text, templateId } = body;

    if (!authorDevice || !text) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ thiết bị và nội dung hồi âm' },
        { status: 400 }
      );
    }

    const result = db.addReplyToBottle({
      bottleId: params.id,
      authorDevice,
      text,
      templateId
    });

    if (result.tier === 1) {
      return NextResponse.json(
        {
          success: false,
          tier: 1,
          caring: true,
          message: result.error || 'Lời nhắn này được giữ lại vì bạn xứng đáng nhận được sự đồng hành tốt hơn.',
          error: result.error
        },
        { status: 200 }
      );
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Lỗi gửi lời nhắn' }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        reply: result.reply,
        bottle: result.bottle
      },
      { status: 201 }
    );
  } catch (err: any) {
    const isTier3 = err.message?.includes('tiêu chuẩn an toàn');
    return NextResponse.json(
      {
        error: err.message || 'Lỗi xử lý gửi lời hồi âm',
        tier: isTier3 ? 3 : undefined
      },
      { status: 400 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { action, replyId, authorDevice } = body;

    if (!replyId) {
      return NextResponse.json({ error: 'Thiếu replyId' }, { status: 400 });
    }

    if (action === 'heart') {
      const reply = db.heartReply(replyId);
      if (!reply) {
        return NextResponse.json({ error: 'Không tìm thấy lời nhắn' }, { status: 404 });
      }
      return NextResponse.json({ success: true, reply });
    }

    if (action === 'hide') {
      if (!authorDevice) {
        return NextResponse.json({ error: 'Thiếu authorDevice' }, { status: 400 });
      }
      const ok = db.hideBottleReply(params.id, replyId, authorDevice);
      return NextResponse.json({ success: ok, isHidden: true });
    }

    if (action === 'unhide') {
      if (!authorDevice) {
        return NextResponse.json({ error: 'Thiếu authorDevice' }, { status: 400 });
      }
      const ok = db.unhideBottleReply(params.id, replyId, authorDevice);
      return NextResponse.json({ success: ok, isHidden: false });
    }

    return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi cập nhật lời nhắn' }, { status: 400 });
  }
}
