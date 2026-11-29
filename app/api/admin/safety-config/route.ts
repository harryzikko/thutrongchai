import { NextRequest, NextResponse } from 'next/server';
import {
  getHotlines,
  getSafetyPhrases,
  addSafetyPhrase,
  updateSafetyPhrase,
  deleteSafetyPhrase
} from '@/lib/safety';
import { verifyAdminRequest } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  try {
    if (!verifyAdminRequest(req)) {
      return NextResponse.json({ error: 'Truy cập bị từ chối: Yêu cầu quyền quản trị viên' }, { status: 401 });
    }

    const hotlines = getHotlines();
    const phrases = getSafetyPhrases();

    return NextResponse.json({
      hotlines,
      phrases
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi tải cấu hình an toàn' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminRequest(req)) {
      return NextResponse.json({ error: 'Truy cập bị từ chối: Yêu cầu quyền quản trị viên' }, { status: 401 });
    }

    const body = await req.json();
    const { action, phrase, id } = body;

    if (action === 'add') {
      if (!phrase || !phrase.phrase || !phrase.tier) {
        return NextResponse.json(
          { error: 'Vui lòng cung cấp cụm từ và cấp độ an toàn (tier 1, 2, 3)' },
          { status: 400 }
        );
      }
      const created = addSafetyPhrase({
        phrase: phrase.phrase.trim(),
        tier: Number(phrase.tier) as 1 | 2 | 3,
        category: phrase.category || 'custom',
        enabled: phrase.enabled !== false
      });
      return NextResponse.json({ success: true, phrase: created });
    }

    if (action === 'update') {
      if (!phrase || !phrase.id) {
        return NextResponse.json(
          { error: 'Thiếu thông tin cụm từ cần cập nhật' },
          { status: 400 }
        );
      }
      const ok = updateSafetyPhrase(phrase);
      return NextResponse.json({ success: ok });
    }

    if (action === 'delete') {
      if (!id) {
        return NextResponse.json({ error: 'Thiếu id cụm từ cần xóa' }, { status: 400 });
      }
      const ok = deleteSafetyPhrase(id);
      return NextResponse.json({ success: ok });
    }

    return NextResponse.json({ error: 'Hành động không hợp lệ' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi cập nhật cấu hình an toàn' },
      { status: 400 }
    );
  }
}
