import { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  checkAccessPassword,
  createAccessToken,
  isAccessGateEnabled,
} from '@/lib/access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** 访问密码尝试限流：同一 IP 五分钟内 5 次 */
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function clientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'local'
  );
}

function tooMany(request: Request): number {
  const now = Date.now();
  const ip = clientIp(request);
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  }
  entry.count += 1;
  if (entry.count > MAX_ATTEMPTS) return Math.ceil((entry.resetAt - now) / 1000);
  return 0;
}

export async function POST(request: Request) {
  if (!isAccessGateEnabled()) {
    return NextResponse.json({ ok: false, error: '访问密码未启用' }, { status: 404 });
  }

  const retryAfter = tooMany(request);
  if (retryAfter > 0) {
    return NextResponse.json(
      { ok: false, error: `尝试次数过多，${Math.ceil(retryAfter / 60)} 分钟后再试` },
      { status: 429 },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: '请求体不合法' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!checkAccessPassword(password)) {
    return NextResponse.json({ ok: false, error: '密码不正确' }, { status: 401 });
  }

  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const isHttps = forwardedProto === 'https' || new URL(request.url).protocol === 'https:';

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ACCESS_COOKIE, createAccessToken(), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE,
    secure: isHttps,
  });
  return response;
}
