import { NextRequest } from 'next/server';
import crypto from 'crypto';

const DEFAULT_ADMIN_SECRET = 'thutrongchai@admin2026';

export function getAdminSecret(): string {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_SECRET;
}

export function generateAdminToken(): string {
  const secret = getAdminSecret();
  const timestamp = Date.now().toString();
  const hmac = crypto.createHmac('sha256', secret).update(`admin:${timestamp}`).digest('hex');
  return `${timestamp}.${hmac}`;
}

export function isValidAdminToken(token: string): boolean {
  if (!token) return false;
  const secret = getAdminSecret();

  // Allow direct secret matching as well
  if (token === secret) return true;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [timestamp, hmac] = parts;
  const timeNum = Number(timestamp);
  if (isNaN(timeNum)) return false;

  // Max age: 14 days
  if (Date.now() - timeNum > 14 * 86400 * 1000) {
    return false;
  }

  const expectedHmac = crypto.createHmac('sha256', secret).update(`admin:${timestamp}`).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(expectedHmac));
}

export function verifyAdminRequest(req: NextRequest): boolean {
  // 1. Check custom header x-admin-key
  const customKey = req.headers.get('x-admin-key');
  if (customKey && isValidAdminToken(customKey)) {
    return true;
  }

  // 2. Check Authorization Bearer header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (isValidAdminToken(token)) {
      return true;
    }
  }

  // 3. Check admin_token cookie
  const cookieToken = req.cookies.get('admin_token')?.value;
  if (cookieToken && isValidAdminToken(cookieToken)) {
    return true;
  }

  return false;
}
