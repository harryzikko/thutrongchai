import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAdminRequest } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  try {
    if (!verifyAdminRequest(req)) {
      return NextResponse.json({ error: 'Truy cập bị từ chối: Yêu cầu quyền quản trị viên' }, { status: 401 });
    }

    const queue = db.getAdminQueue();
    const logs = db.getDecisionLogs();

    return NextResponse.json({
      queue,
      logs,
      totalHeld: queue.length
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi lấy danh sách hàng chờ ưu tiên' },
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
    const { bottleId, adminId, decision, reason } = body;

    if (!bottleId || !decision) {
      return NextResponse.json(
        { error: 'Thiếu bottleId hoặc quyết định xử lý (approve, keep_held, remove)' },
        { status: 400 }
      );
    }

    if (!['approve', 'keep_held', 'remove'].includes(decision)) {
      return NextResponse.json(
        { error: 'Quyết định không hợp lệ' },
        { status: 400 }
      );
    }

    const result = db.makeAdminDecision({
      bottleId,
      adminId: adminId || 'admin-reviewer',
      decision,
      reason: reason || 'Xem xét an toàn nội dung'
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Lỗi cập nhật quyết định xử lý' },
      { status: 400 }
    );
  }
}
