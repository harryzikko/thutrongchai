import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAdminRequest } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';
    const admin = searchParams.get('admin') === 'true';

    if (all) {
      const announcements = db.getAllSeaAnnouncements();
      return NextResponse.json({ announcements });
    }

    if (admin) {
      const announcement = db.getLatestSeaAnnouncement();
      return NextResponse.json({ announcement });
    }

    const announcement = db.getActiveSeaAnnouncement();
    return NextResponse.json({ announcement });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi tải thông báo' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Check if reaction update
    if (body.reaction) {
      const { id, reaction } = body;
      if (!id || !['heart', 'wave', 'sparkle'].includes(reaction)) {
        return NextResponse.json({ error: 'Dữ liệu phản hồi không hợp lệ' }, { status: 400 });
      }
      const reactions = db.reactSeaAnnouncement(id, reaction);
      return NextResponse.json({ success: true, reactions });
    }

    // Admin create or update announcement
    if (!verifyAdminRequest(req)) {
      return NextResponse.json({ error: 'Truy cập bị từ chối: Yêu cầu quyền quản trị viên' }, { status: 401 });
    }

    const { title, content, type, active, id, resetReactions } = body;
    if (!title || !content) {
      return NextResponse.json({ error: 'Tiêu đề và nội dung không được để trống' }, { status: 400 });
    }

    const updated = db.updateSeaAnnouncement({
      id,
      title,
      content,
      type: type || 'notice',
      active: active !== undefined ? active : true,
      resetReactions: !!resetReactions
    });

    return NextResponse.json({ success: true, announcement: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi xử lý thông báo' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!verifyAdminRequest(req)) {
      return NextResponse.json({ error: 'Truy cập bị từ chối: Yêu cầu quyền quản trị viên' }, { status: 401 });
    }

    const body = await req.json();
    const { id, title, content, type, active, resetReactions } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Tiêu đề và nội dung không được để trống' }, { status: 400 });
    }

    const updated = db.updateSeaAnnouncement({
      id,
      title,
      content,
      type: type || 'notice',
      active: active !== undefined ? active : true,
      resetReactions: !!resetReactions
    });

    return NextResponse.json({ success: true, announcement: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi khi cập nhật bản tin' }, { status: 500 });
  }
}
