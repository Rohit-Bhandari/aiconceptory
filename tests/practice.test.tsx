import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PracticeBoard } from '@/components/practice/PracticeBoard';
import { ProgressFile } from '@/components/map/ProgressFile';
import { NO_FILTER, companies, filterQuestions, parseMarks, pickRound, readMarks, setMark, type PracticeIndex } from '@/lib/practice';
import { makeBackup, restoreBackup } from '@/lib/backup';
import { isDone, markDone, markNotDone } from '@/lib/progress';

const index: PracticeIndex = {
  modules: [{ number: 1, title: 'Basics' }, { number: 2, title: 'Trees' }],
  lessons: [{ id: '1-a', url: '/learn/a', name: '1.1 Means', module: 1 }, { id: '2-b', url: '/learn/b', name: '2.1 Trees', module: 2 }],
  questions: Array.from({ length: 30 }, (_, i) => ({ key: `${i < 12 ? '1-a' : '2-b'}/q${i}`, lesson: i < 12 ? 0 : 1, id: `q${i}`, tier: (i % 3) as 0 | 1 | 2, text: `Question number ${i}`, asked: i % 5 ? [] : [[i % 2 ? 'Google' : 'Meta', 2026] as [string, number]] })),
};
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const count = () => screen.getByTestId('practice-count').textContent!;

describe('practice', () => {
  it('filters by topic, company, level, status and words', () => {
    const n = (f: object, marks = {}) => filterQuestions(index, { ...NO_FILTER, ...f }, marks).length;
    expect(n({})).toBe(30);
    expect(n({ module: '1' })).toBe(12);
    expect(n({ tier: '0' })).toBe(10);
    expect(n({ asked: true })).toBe(6);
    expect(n({ company: 'Meta' })).toBe(3);
    expect(n({ words: 'trees 2' })).toBeGreaterThan(0);
    const marks = { '1-a/q0': { result: 'knew' as const, at: '2026-12-01T00:00:00Z' } };
    expect(n({ state: 'knew' }, marks)).toBe(1);
    expect(n({ state: 'new' }, marks)).toBe(29);
    expect(companies(index)).toEqual([['Google', 3], ['Meta', 3]]);
  });
  it('picks ten different ones, and known ones only when nothing else is left', () => {
    const marks = Object.fromEntries(index.questions.slice(0, 22).map((q, i) => [q.key, { result: 'knew' as const, at: new Date(2026, 0, 30 - i).toISOString() }]));
    const r = pickRound(index.questions, marks, () => 0.5);
    expect(new Set(r.map((q) => q.key)).size).toBe(10);
    expect(r.slice(0, 8).every((q) => !marks[q.key])).toBe(true);
    expect(r[8].id).toBe('q21');
    expect(index.questions[0].id).toBe('q0');
  });
  it('ignores broken saved data', () => {
    expect(parseMarks('{oops')).toEqual({});
    expect(parseMarks('[1]')).toEqual({});
    expect(parseMarks('{"a":{"result":"maybe","at":"2026-01-01"},"b":{"result":"again","at":"2026-01-01"},"c":null}')).toEqual({ b: { result: 'again', at: '2026-01-01' } });
  });
  it('plays a round to the end and remembers it', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ lesson: 'x', researched: '2026-12-29', questions: index.questions.map((q) => ({ id: q.id, tier: 'must', question: q.text, tests: 't', answer: `The answer to ${q.id}.`, followUps: [], mistakes: [], reported: [], sources: [] })) })));
    render(<PracticeBoard load={async () => index} random={() => 0} />);
    fireEvent.change(await screen.findByLabelText('Level'), { target: { value: '0' } });
    expect(count()).toContain('10 of 30');
    fireEvent.click(screen.getByRole('button', { name: 'Practise 10 at random' }));
    for (let i = 0; i < 10; i++) {
      expect(screen.getByTestId('round-pos').textContent).toBe(`Question ${i + 1} of 10`);
      fireEvent.click(screen.getByRole('button', { name: 'Show the answer' }));
      await screen.findByText(/The answer to q/);
      fireEvent.click(screen.getByRole('button', { name: i < 7 ? 'I knew it' : 'Again later' }));
    }
    expect(screen.getByTestId('round-result').textContent).toBe('7 of 10 known');
    fireEvent.click(screen.getByRole('button', { name: 'Back to the list' }));
    expect(count()).toContain('7 known · 3 again');
    fireEvent.change(screen.getByLabelText('My status'), { target: { value: 'again' } });
    expect(count()).toContain('3 of 30');
  });
  it('says so when the questions cannot be loaded, and tries again', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(index);
    render(<PracticeBoard load={load} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(count()).toContain('30 of 30'));
  });
});

describe('progress as a file', () => {
  it('comes back complete, and adds without deleting', () => {
    markDone('0-numpy'); setMark('1-a/q1', 'again');
    localStorage.setItem('aiconceptory-mocks', '{"r1":80}');
    const file = JSON.stringify(makeBackup());
    localStorage.clear();
    markDone('0-pandas');
    expect(restoreBackup(file)).toEqual({ lessons: 1, questions: 1 });
    expect(isDone('0-numpy') && isDone('0-pandas')).toBe(true);
    expect(readMarks()['1-a/q1'].result).toBe('again');
    expect(localStorage.getItem('aiconceptory-mocks')).toBe('{"r1":80}');
    markNotDone('0-numpy');
  });
  it('keeps the newer mark and refuses foreign files', () => {
    const at = '2020-01-01T00:00:00Z';
    setMark('x', 'knew');
    restoreBackup(JSON.stringify({ site: 'aiconceptory', version: 1, practice: { x: { result: 'again', at } } }));
    expect(readMarks().x.result).toBe('knew');
    for (const bad of ['no json', '{}', '[]', 'null', '{"site":"other","version":1}']) expect(() => restoreBackup(bad)).toThrow(/isn’t a file/);
  });
  it('tells what it read', async () => {
    const { container } = render(<ProgressFile />);
    fireEvent.change(container.querySelector('input')!, { target: { files: [{ text: async () => '{}' }] } });
    await waitFor(() => expect(screen.getByTestId('progress-note').textContent).toMatch(/isn’t a file/));
  });
});

describe('a link to one question', () => {
  it('opens it, also when the address changes later', async () => {
    const { QAReveal } = await import('@/components/lesson/QAReveal');
    Element.prototype.scrollIntoView = vi.fn();
    const q = (id: string) => ({ id, tier: 'must' as const, question: `Q ${id}`, tests: 't', answer: `Answer ${id}`, followUps: [], mistakes: [], reported: [], sources: [] });
    window.location.hash = '#q-one';
    render(<QAReveal data={{ lesson: 'x', researched: '2026-12-29', questions: [q('one'), q('two')] } as never} />);
    await screen.findByText('Answer one');
    expect(screen.queryByText('Answer two')).toBeNull();
    window.location.hash = '#q-two';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await screen.findByText('Answer two');
    window.location.hash = '';
  });
});
