import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { OutOfNoise } from '@/components/lesson/OutOfNoise';
import { AMP, guess, make, nearest, PICS, type Prompt } from '@/lib/outofnoise';
import guesses from './fixtures/outofnoise-guess.json';
import ref from './fixtures/outofnoise-ref.json';

HTMLCanvasElement.prototype.getContext = (() => null) as never;
afterEach(cleanup);
describe('OutOfNoise', () => {
  it('matches the independent reference', () => {
    expect(PICS.length).toBe(36);
    expect(new Set(PICS.map((p) => p.px.join())).size).toBe(36);
    for (const c of ref) c.r.forEach(([i, d, sum, px], k) => {
      const x = make(k + 1, c.p as Prompt, c.g, c.st, c.up);
      const n = nearest(x);
      // two pictures can be equally close, so compare the distance to the one that the reference names
      expect(Math.sqrt(PICS[i].px.reduce((s, b, j) => s + (x[j] / AMP - b) ** 2, 0) / x.length)).toBeCloseTo(n.dist, 6);
      expect(n.dist).toBeCloseTo(d, 6);
      expect(x.reduce((s, v) => s + v, 0)).toBeCloseTo(sum, 6);
      expect(x[100]).toBeCloseTo(px, 6);
    });
  });
  it('suspects the average at the start, and matches the reference on the way', () => {
    for (const c of guesses) c.r.forEach(([sum, px], k) => {
      const d = guess(k + 1, c.p as Prompt, c.g, c.st, c.up);
      expect(d.reduce((s, v) => s + v, 0)).toBeCloseTo(sum, 6);
      expect(d[100]).toBeCloseTo(px, 6);
    });
    render(<OutOfNoise />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByTestId('verdict').textContent).toContain('The same suspicion, eight times');
  });
  it('goes from a blurry average to sharp copies, and to monotony', () => {
    render(<OutOfNoise />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    const end = () => { const s = screen.getByRole('slider') as HTMLInputElement; fireEvent.change(s, { target: { value: s.max } }); };
    expect(verdict()).toContain('Pure noise');
    end();
    expect(verdict()).toContain('the same blurry picture');
    fireEvent.click(screen.getByLabelText('10'));
    expect(verdict()).toContain('Pure noise');
    end();
    expect(verdict()).toContain('a copy of a training picture');
    fireEvent.click(screen.getByLabelText('8: push hard'));
    end();
    expect(verdict()).toContain('different ones');
    fireEvent.click(screen.getByLabelText('0: ignore it'));
    end();
    expect(verdict()).toContain('of 8 show a house');
    fireEvent.click(screen.getByLabelText('8: push hard'));
    fireEvent.click(screen.getByLabelText('1'));
    end();
    expect(verdict()).toContain('Far too much');
  });
});
