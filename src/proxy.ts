import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  ACCESS_COOKIE,
  isAccessGateEnabled,
  verifyAccessToken,
} from '@/lib/access';

/**
 * 整站访问密码的闸门（Next 16：middleware 已改名 proxy）。
 * 只在 SITE_ACCESS_PASSWORD 非空时生效；未带有效 cookie 的页面请求跳到 /unlock，
 * /api/* 请求直接 401（不重定向，前端会看到 JSON）。
 */
export function proxy(request: NextRequest) {
  if (!isAccessGateEnabled()) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname === '/unlock' || pathname === '/api/unlock') return NextResponse.next();
  if (pathname === '/favicon.ico' || pathname === '/icon.svg') return NextResponse.next();
  if (pathname.startsWith('/live2d/') || pathname.startsWith('/_l2d/')) return NextResponse.next();

  if (verifyAccessToken(request.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ ok: false, error: '需要访问密码' }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = '/unlock';
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // 静态资源不走闸门，否则登录页自己的 CSS/JS 也加载不出来。
  matcher: ['/((?!_next/static|_next/image|live2d/|_l2d/).*)'],
};
