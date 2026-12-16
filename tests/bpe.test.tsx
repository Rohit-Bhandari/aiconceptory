// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { encode, preTokenize, trainBpe } from '@/lib/bpe';
import { BpeStepper } from '@/components/lesson/BpeStepper';
import { TokenCompare, type TokenData } from '@/components/lesson/TokenCompare';
import ref from './fixtures/bpe-ref.json';
import tokenData from '@/lib/data/token-compare.json';

// Reference: tests/fixtures/bpe-ref.json, produced by Hugging Face tokenizers 0.23 (BpeTrainer with a Whitespace
// pre-tokenizer and end_of_word_suffix "</w>"), by scratchpad export71.py.
type Corpus = { text: string; merges: [string, string][]; encode: Record<string, Record<string, string[]>> };
const corpora = (ref as unknown as { corpora: Record<string, Corpus> }).corpora;

afterEach(cleanup);

describe('BPE matches Hugging Face tokenizers', { timeout: 60000 }, () => {
  for (const [name, c] of Object.entries(corpora)) {
    it(`${name}: the same merges in the same order`, () => {
      const state = trainBpe(c.text, c.merges.length);
      expect(state.merges.map((m) => m.pair)).toEqual(c.merges);
    });
    it(`${name}: encodes new words like the trained tokenizer`, () => {
      for (const [k, words] of Object.entries(c.encode)) {
        const merges = c.merges.slice(0, Number(k));
        for (const [w, tokens] of Object.entries(words)) expect(encode(w, merges)).toEqual(tokens);
      }
    });
  }

  it('training stops when every word is a single token, and counts are consistent', () => {
    const s = trainBpe(corpora.classic.text, 100);
    expect(s.merges).toHaveLength(13);
    expect(s.merges[0]).toMatchObject({ pair: ['e', 's'], count: 9 });
    expect(s.words.every((w) => w.pieces.length === 1)).toBe(true);
    expect(s.vocab).toHaveLength(13 + 13);
  });

  it('pre-tokenises words and punctuation separately', () => {
    expect(preTokenize('The cat, sat.')).toEqual(['The', 'cat', ',', 'sat', '.']);
  });
});

describe('BpeStepper widget', () => {
  it('steps through merges and tokenises a typed word', () => {
    render(<BpeStepper />);
    expect(screen.getByTestId('merge-count').textContent).toBe('0');
    fireEvent.click(screen.getByRole('button', { name: 'Next merge' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next merge' }));
    expect(screen.getByTestId('merge-count').textContent).toBe('2');
    expect(screen.getByTestId('merges').textContent).toContain('es + t_');
    fireEvent.change(screen.getByLabelText('Merges learned'), { target: { value: '13' } });
    fireEvent.change(screen.getByLabelText('Try a word'), { target: { value: 'lowest' } });
    expect(screen.getByTestId('try-tokens').textContent).toBe(encode('lowest', corpora.classic.merges).join(' '));
  });

  it('trains on your own text', () => {
    render(<BpeStepper />);
    fireEvent.change(screen.getByLabelText('Training text'), { target: { value: 'own' } });
    fireEvent.change(screen.getByLabelText('Your text'), { target: { value: 'banana bandana banana' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next merge' }));
    const first = trainBpe('banana bandana banana', 1).merges[0].pair.map((x) => x.replace('</w>', '_')).join(' + ');
    expect(screen.getByTestId('merges').textContent).toContain(first);
  });
});

describe('TokenCompare widget', () => {
  it('shows token counts from the real tokenisers', () => {
    const data = tokenData as unknown as TokenData;
    render(<TokenCompare data={data} />);
    fireEvent.change(screen.getByLabelText('Text'), { target: { value: 'Hindi' } });
    const rows = screen.getByTestId('counts').querySelectorAll('tbody tr');
    expect(rows).toHaveLength(data.tokenizers.length);
    expect(rows[0].textContent).toContain(String(data.tokenizers[0].tokens.Hindi.length));
  });
});
