import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId') || '';

    if (!deviceId) {
      return NextResponse.json({ error: 'Thiếu deviceId' }, { status: 400 });
    }

    const tickets = db.getSupportTickets(deviceId);
    const quota = db.getSupportQuota(deviceId);

    return NextResponse.json({ tickets, quota });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi server' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { deviceId, topic, content } = body;

    if (!deviceId || !topic || !content) {
      return NextResponse.json({ error: 'Thiếu thông tin yêu cầu hỗ trợ.' }, { status: 400 });
    }

    if (content.trim().length < 5 || content.trim().length > 1000) {
      return NextResponse.json({ error: 'Mô tả cần từ 5 đến 1000 ký tự.' }, { status: 400 });
    }

    const ticket = db.createSupportTicket({ deviceId, topic, content });
    const quota = db.getSupportQuota(deviceId);

    return NextResponse.json({ ticket, quota, message: 'Gửi yêu cầu hỗ trợ thành công!' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi gửi yêu cầu hỗ trợ.' }, { status: 400 });
  }
}
