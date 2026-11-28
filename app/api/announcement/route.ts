import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const announcement = db.getActiveSeaAnnouncement();
    return NextResponse.json({ announcement });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi tải thông báo' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, reaction } = body;

    if (!id || !reaction || !['heart', 'wave', 'sparkle'].includes(reaction)) {
      return NextResponse.json({ error: 'Dữ liệu phản hồi không hợp lệ' }, { status: 400 });
    }

    const reactions = db.reactSeaAnnouncement(id, reaction);
    return NextResponse.json({ success: true, reactions });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi ghi nhận phản hồi' }, { status: 500 });
  }
}
