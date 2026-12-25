// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ParseCompare } from '@/components/lesson/ParseCompare';
import { RagTrace } from '@/components/lesson/RagTrace';
import { verdict } from '@/lib/rag-trace';
import pages from '@/lib/data/parse-compare.json';
import trace from '@/lib/data/rag-trace.json';

afterEach(cleanup);

const KINDS = ['one fact', 'two passages', 'old and new', 'all passages', 'not there'];

describe('RAG trace', () => {
  it('has the totals that the notebook printed', () => {
    const totals = Object.fromEntries(trace.settings.map((s) => [s.name, KINDS.map((k) => trace.questions.filter((q, i) => q.kind === k && s.ok[i]).length)]));
    expect(totals).toEqual({
      'no documents': [0, 0, 0, 0, 3],
      'top 1': [6, 0, 1, 0, 6],
      'top 3': [6, 3, 3, 0, 6],
      'top 6': [6, 6, 3, 0, 6],
      'all 26': [6, 4, 2, 0, 5],
      'top 3, only current': [6, 3, 6, 0, 6],
    });
  });
  it('blames the same step as the notebook', () => {
    const count = (name: string) => {
      const s = trace.settings.find((x) => x.name === name)!;
      const all = trace.questions.map((q, i) => verdict(s.ok[i], q.needs, s.found![i]));
      return [all.filter((v) => v === 'search').length, all.filter((v) => v === 'model').length];
    };
    expect(count('top 1')).toEqual([16, 1]);
    expect(count('top 3')).toEqual([9, 3]);
    expect(count('top 6')).toEqual([6, 3]);
    expect(count('all 26')).toEqual([0, 13]);
  });
  it('shows blame and repair for the return fee', () => {
    render(<RagTrace />);
    const text = () => screen.getByTestId('rag-trace').textContent!;
    expect(text()).toContain('not to blame');
    fireEvent.click(screen.getByRole('button', { name: 'top 3, only current' }));
    expect(text()).toContain('The answer is right');
    expect(text()).toContain('6 of 6');
    fireEvent.click(screen.getByRole('button', { name: 'no documents' }));
    expect(text()).toContain('from memory');
    fireEvent.click(screen.getByRole('button', { name: 'top 3' }));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '20' } });
    expect(text()).toContain('search is to blame');
    expect(screen.getByText(/of the 10 needed passages/)).toBeTruthy();
  });
});

describe('parse comparison', () => {
  it('has a picture for every page and text that fits the claims', () => {
    for (const p of pages) for (const i of [p.image, p.image2]) if (i) expect(existsSync(`public${i[0]}`)).toBe(true);
    const [columns, table, breaks, scan, web] = pages;
    expect(columns.text[0]).toContain('takes place on Friday The course takes place on Sunday');
    expect(table.text[0]).toMatch(/^Lathe 9 euros Friday$/m);
    expect(table.text[1]).toContain('| Lathe | 9 euros |  | Friday |');
    expect(breaks.text.map((t) => t.includes('washbasin'))).toEqual([false, true]);
    expect(scan.text[0]).toBe('');
    expect(web.text.map((t) => t.split(/\s+/).length)).toEqual([102, 53]);
  });
  it('switches document and method', () => {
    render(<ParseCompare />);
    const text = () => screen.getByTestId('parse-compare').textContent!;
    expect(text()).toContain('50%');
    expect(text()).toContain('(wrong)');
    fireEvent.click(screen.getByRole('button', { name: /left half/ }));
    expect(text()).toContain('100%');
    fireEvent.click(screen.getByRole('button', { name: 'scan' }));
    expect(text()).toContain('0171224466');
    fireEvent.click(screen.getByRole('button', { name: /simple text/ }));
    expect(screen.getByLabelText('Text that was read').textContent).toContain('nothing at all');
    fireEvent.click(screen.getByRole('button', { name: 'web page' }));
    expect(screen.getByLabelText('The web page')).toBeTruthy();
  });
});
