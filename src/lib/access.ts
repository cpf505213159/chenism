import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * 整站访问密码：设置 SITE_ACCESS_PASSWORD 后整站（含 /api）未验证一律跳到 /unlock。
 * 不设该变量 = 门开着（默认保持现在的行为）。
 */

export const ACCESS_COOKIE = 'chenism_access';
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 30; // 30 天

export function isAccessGateEnabled(): boolean {
  return (process.env.SITE_ACCESS_PASSWORD ?? '').length > 0;
}

function secret(): string {
  return process.env.SITE_ACCESS_SECRET ?? `chenism-access::${process.env.SITE_ACCESS_PASSWORD ?? ''}`;
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function createAccessToken(): string {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + ACCESS_MAX_AGE * 1000 })).toString(
    'base64url',
  );
  return `${payload}.${sign(payload)}`;
}

export function verifyAccessToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  const expected = sign(payload);
  const given = Buffer.from(signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp?: unknown };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

/** 定长比较，避免通过响应时间推断密码 */
export function checkAccessPassword(given: string): boolean {
  if (!isAccessGateEnabled()) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(process.env.SITE_ACCESS_PASSWORD ?? '');
  return a.length === b.length && timingSafeEqual(a, b);
}
