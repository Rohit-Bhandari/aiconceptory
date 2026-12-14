import { describe, expect, it } from 'vitest';
import { appName } from '@/lib/shared';

describe('smoke', () => {
  it('resolves the @ alias', () => {
    expect(appName).toBe('AIConceptory');
  });
});
