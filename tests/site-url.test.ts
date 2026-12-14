import { describe, expect, it } from 'vitest';
import { siteUrl } from '@/lib/shared';

describe('siteUrl', () => {
  it('prefers NEXT_PUBLIC_SITE_URL when set', () => {
    expect(
      siteUrl({ NEXT_PUBLIC_SITE_URL: 'https://aiconceptory.com', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }),
    ).toBe('https://aiconceptory.com');
  });

  it('uses the Vercel production domain when no site URL is set', () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'aiconceptory.vercel.app' })).toBe(
      'https://aiconceptory.vercel.app',
    );
  });

  it('falls back to localhost outside Vercel', () => {
    expect(siteUrl({})).toBe('http://localhost:3000');
  });
});
