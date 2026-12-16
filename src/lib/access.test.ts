import { afterEach, describe, expect, it } from 'vitest';
import {
  checkAccessPassword,
  createAccessToken,
  isAccessGateEnabled,
  verifyAccessToken,
} from './access';

const original = process.env.SITE_ACCESS_PASSWORD;

afterEach(() => {
  if (original === undefined) delete process.env.SITE_ACCESS_PASSWORD;
  else process.env.SITE_ACCESS_PASSWORD = original;
});

describe('site access gate', () => {
  it('is disabled without SITE_ACCESS_PASSWORD', () => {
    delete process.env.SITE_ACCESS_PASSWORD;
    expect(isAccessGateEnabled()).toBe(false);
  });

  it('checks the configured password', () => {
    process.env.SITE_ACCESS_PASSWORD = 'correct horse';
    expect(isAccessGateEnabled()).toBe(true);
    expect(checkAccessPassword('correct horse')).toBe(true);
    expect(checkAccessPassword('wrong')).toBe(false);
  });

  it('issues and verifies a signed token', () => {
    process.env.SITE_ACCESS_PASSWORD = 'correct horse';
    const token = createAccessToken();
    expect(verifyAccessToken(token)).toBe(true);
    expect(verifyAccessToken(`${token}x`)).toBe(false);
    expect(verifyAccessToken(undefined)).toBe(false);
  });

  it('rejects a token signed with another password', () => {
    process.env.SITE_ACCESS_PASSWORD = 'password one';
    const token = createAccessToken();
    process.env.SITE_ACCESS_PASSWORD = 'password two';
    expect(verifyAccessToken(token)).toBe(false);
  });
});
