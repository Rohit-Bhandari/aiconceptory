// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { AnswerBody } from '@/components/lesson/QAReveal';

afterEach(cleanup);

describe('AnswerBody tables and italics', () => {
  it('shows a table with formatting in its cells', () => {
    const { container } = render(<AnswerBody text={'Before:\n\n| | A |\n|---|---|\n| **x** | `y` and *z* |\n\nAfter.'} />);
    expect([...container.querySelectorAll('th')].map((c) => c.textContent)).toEqual(['', 'A']);
    expect([...container.querySelectorAll('td')].map((c) => c.innerHTML.replace(/ class="[^"]*"/g, ''))).toEqual(['<strong>x</strong>', '<code>y</code> and <em>z</em>']);
    expect(container.querySelectorAll('p')).toHaveLength(2);
  });
  it('leaves multiplication signs alone', () => {
    const { container } = render(<AnswerBody text="2 * 3 * 4 and a*b*c" />);
    expect(container.querySelector('em')).toBeNull();
    expect(container.textContent).toBe('2 * 3 * 4 and a*b*c');
  });
});

describe('every published answer', () => {
  const dir = path.join(process.cwd(), 'content', 'qa');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    it(`${file} shows no raw formatting signs`, () => {
      const { questions } = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      for (const q of questions) {
        const { container, unmount } = render(<AnswerBody text={q.answer} />);
        for (const t of container.querySelectorAll('table')) {
          const width = t.querySelectorAll('th').length;
          for (const row of t.querySelectorAll('tbody tr')) expect(row.children.length, q.id).toBe(width);
        }
        container.querySelectorAll('code').forEach((c) => c.remove());
        const left = container.textContent!;
        expect(left, q.id).not.toMatch(/\|\s*-{3}|\*\*|(?<![\w*])\*[A-Za-z][^*\n]*[A-Za-z.,]\*(?!\w)/);
        for (const p of container.querySelectorAll('p')) expect(p.textContent, q.id).not.toMatch(/^\s*- |[.:;,?] - \S/);
        unmount();
      }
    });
  }
});
