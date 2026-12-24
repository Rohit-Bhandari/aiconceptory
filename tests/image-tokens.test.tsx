// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ImageTokens } from '@/components/lesson/ImageTokens';
import { claudeTokens, pyRound, qwenTokens, smolTokens } from '@/lib/image-tokens';
import ref from './fixtures/image-tokens-ref.json';

// Reference: the real Qwen3-VL and SmolVLM image processors, and Anthropic's published reference code, on 34 picture sizes.
afterEach(cleanup);

describe('image token rules match the references', () => {
  it('for every size', () => {
    for (const r of ref) {
      expect(qwenTokens(r.w, r.h).tokens, `qwen ${r.w}x${r.h}`).toBe(r.qwen);
      expect(smolTokens(r.w, r.h).tokens, `smol ${r.w}x${r.h}`).toBe(r.smol);
      const [std, high] = [claudeTokens(r.w, r.h, 1568, 1568), claudeTokens(r.w, r.h)];
      expect([std.width, std.height, std.tokens]).toEqual(r.std);
      expect([high.width, high.height, high.tokens]).toEqual(r.high);
    }
  });
  it('gives the token counts in the published table', () => {
    for (const [w, h, std, high] of [[200, 200, 64, 64], [1000, 1000, 1296, 1296], [1092, 1092, 1521, 1521], [1920, 1080, 1560, 2691], [2000, 1500, 1564, 3888], [3840, 2160, 1560, 4784]]) {
      expect(claudeTokens(w, h, 1568, 1568).tokens).toBe(std);
      expect(claudeTokens(w, h).tokens).toBe(high);
    }
  });
  it('rounds like Python', () => {
    expect([0.5, 1.5, 2.5, 2.4, 2.6].map(pyRound)).toEqual([0, 2, 2, 2, 3]);
  });
});

describe('ImageTokens', () => {
  const text = () => screen.getByTestId('image-tokens').textContent!;
  it('changes with the picture, the size and the model', () => {
    render(<ImageTokens />);
    fireEvent.click(screen.getByRole('button', { name: 'HD screenshot' }));
    expect(text()).toContain('2,040 tokens');
    fireEvent.click(screen.getByRole('button', { name: '50%' }));
    expect(text()).toContain('510 tokens');
    fireEvent.click(screen.getByRole('button', { name: 'LLaVA-1.5' }));
    expect(text()).toContain('576 tokens');
    fireEvent.click(screen.getByRole('button', { name: '100%' }));
    fireEvent.click(screen.getByRole('button', { name: /Claude/ }));
    expect(text()).toContain('2,691 tokens');
  });
});
