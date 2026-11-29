import { NextRequest, NextResponse } from 'next/server';
import { getAdminSecret, generateAdminToken, verifyAdminRequest } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  const isAuth = verifyAdminRequest(req);
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { secret } = body;

    if (!secret || typeof secret !== 'string') {
      return NextResponse.json({ error: 'Vui lòng nhập mật mã quản trị' }, { status: 400 });
    }

    const expectedSecret = getAdminSecret();
    if (secret.trim() !== expectedSecret.trim()) {
      return NextResponse.json({ error: 'Mật mã quản trị không chính xác' }, { status: 401 });
    }

    const token = generateAdminToken();
    const res = NextResponse.json({ success: true, authenticated: true, token });

    res.cookies.set('admin_token', token, {
      httpOnly: true,
      path: '/',
      maxAge: 86400 * 7,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });

    return res;
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Lỗi xác thực' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true, authenticated: false });
  res.cookies.delete('admin_token');
  return res;
}
