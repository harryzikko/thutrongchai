import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const messages = db.getGlobalChatMessages();
    return NextResponse.json({ messages });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi lấy tin nhắn' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, messageId, authorDevice, text, nickname, deviceId } = body;

    if (action === 'heart' && messageId) {
      const hearts = db.heartGlobalChatMessage(messageId);
      return NextResponse.json({ success: true, hearts });
    }

    if (action === 'report' && messageId) {
      const ok = db.reportGlobalChatMessage(messageId);
      return NextResponse.json({ success: ok });
    }

    if (!authorDevice || !text || !text.trim()) {
      return NextResponse.json({ error: 'Thiếu thông tin người gửi hoặc nội dung' }, { status: 400 });
    }

    const msg = db.sendGlobalChatMessage({
      authorDevice,
      text,
      nickname
    });

    return NextResponse.json({ success: true, message: msg });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi gửi tin nhắn' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { messageId, deviceId } = body;

    if (!messageId || !deviceId) {
      return NextResponse.json({ error: 'Thiếu messageId hoặc deviceId' }, { status: 400 });
    }

    const ok = db.deleteGlobalChatMessage(messageId, deviceId);
    if (!ok) {
      return NextResponse.json({ error: 'Không thể xóa tin nhắn' }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi xóa tin nhắn' }, { status: 500 });
  }
}
