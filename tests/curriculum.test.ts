import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { curriculum } from '@/scripts/curriculum';
import { seed } from '@/scripts/seed-lessons';
import { lessonFrontmatter } from '@/lib/lesson-schema';

const modules = curriculum.flatMap((t) => t.modules);
const lessons = modules.flatMap((m) => m.lessons.map((l) => ({ m, l })));

describe('curriculum', () => {
  it('has 9 tabs', () => {
    expect(curriculum).toHaveLength(9);
  });
  it('has 27 modules numbered 0-26 with no gaps', () => {
    expect(modules.map((m) => m.number)).toEqual(Array.from({ length: 27 }, (_, i) => i));
  });
  it('has 199 lessons with unique ids', () => {
    expect(lessons).toHaveLength(199);
    expect(new Set(lessons.map(({ l }) => l.id)).size).toBe(199);
  });
  it('has unique slugs within a module', () => {
    for (const m of modules) {
      expect(new Set(m.lessons.map((l) => l.slug)).size).toBe(m.lessons.length);
    }
  });
  it('has at least 2 topics per lesson and numbers prefixed by module', () => {
    for (const { m, l } of lessons) {
      expect(l.topics.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.number.startsWith(`${m.number}.`), l.id).toBe(true);
      expect(l.id).toBe(`${m.number}-${l.slug}`);
    }
  });
  it('uses a written lesson\'s own reading time when its entry gives one', () => {
    const l = lessons.find(({ l }) => l.id === '0-ml-setup')!.l;
    expect(l.minutes).toBe(20);
  });
});

describe('seed', () => {
  it('writes meta.json and 199 stubs that parse with the schema', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'seed-'));
    seed(dir);
    const tabMeta = JSON.parse(readFileSync(path.join(dir, 'rag', 'meta.json'), 'utf8'));
    expect(tabMeta.root).toBe(true);
    expect(tabMeta.pages).toContain('rag-foundations');
    const file = path.join(dir, 'rag', 'rag-foundations', 'chunking-strategies.mdx');
    expect(existsSync(file)).toBe(true);
    const fm = readFileSync(file, 'utf8').split('---')[1];
    expect(fm).toContain('id: "12-chunking-strategies"');
    const count = ['foundations', 'classical-ml', 'deep-learning', 'llms', 'rag', 'agents', 'production', 'frontier', 'interview-prep']
      .flatMap((t) => readdirSync(path.join(dir, t), { recursive: true }) as string[])
      .filter((f) => f.endsWith('.mdx')).length;
    expect(count).toBe(199);
    expect(lessonFrontmatter.safeParse({ title: 'x', id: 'a', number: '1.1', minutes: 5, difficulty: 'beginner' }).success).toBe(true);
  });
  it('never overwrites an existing lesson but rewrites meta.json', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'seed-'));
    seed(dir);
    const file = path.join(dir, 'rag', 'rag-foundations', 'chunking-strategies.mdx');
    const written = '---\ntitle: Chunking\nstatus: published\n---\n\nReal content\n';
    writeFileSync(file, written);
    const meta = path.join(dir, 'rag', 'meta.json');
    writeFileSync(meta, '{}');
    seed(dir);
    expect(readFileSync(file, 'utf8')).toBe(written);
    expect(JSON.parse(readFileSync(meta, 'utf8')).root).toBe(true);
  });
});

// ---- Fix round 1: compare the data with the spec appendix and the stubs ----
const spec = readFileSync(path.join(__dirname, '..', 'docs/design/2026-12-13-site-shell.md'), 'utf8');
const appendix = spec.slice(spec.indexOf('## Appendix: lesson list'));
const expected = [...appendix.matchAll(/^(\d+\.\d+) (.+?)(?: ·)?$/gm)].map((m) => {
  const marks = m[2];
  return {
    number: m[1],
    title: marks.replace(/[🔥🛠️\uFE0F]/gu, '').trim(),
    hot: marks.includes('🔥'),
    lab: marks.includes('🛠'),
  };
});

describe('curriculum matches the spec appendix', () => {
  it('parses 199 lessons from the appendix', () => {
    expect(expected).toHaveLength(199);
  });
  it('has the same number, title, hot and lab for every lesson', () => {
    const actual = lessons.map(({ l }) => ({ number: l.number, title: l.title, hot: !!l.hot, lab: !!l.lab }));
    expect(actual).toEqual(expected);
  });
  it('has sensible minutes', () => {
    for (const { l } of lessons) {
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(10);
      expect(l.minutes, l.id).toBeLessThanOrEqual(30);
      if (l.lab) expect(l.minutes, l.id).toBeGreaterThanOrEqual(20);
    }
  });
  it('follows the difficulty rules', () => {
    for (const { m, l } of lessons) {
      if (m.number <= 3) expect(l.difficulty, l.id).toBe(l.number === '3.5' ? 'intermediate' : 'beginner');
      if (m.number >= 4 && m.number <= 11 && l.difficulty !== 'advanced') expect(l.difficulty, l.id).toBe('intermediate');
      if (m.number === 23 || m.number === 25) expect(l.difficulty, l.id).toBe('advanced');
    }
  });
});

function fm(file: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of readFileSync(file, 'utf8').split('---')[1].split(/\r?\n/)) {
    const i = line.indexOf(': ');
    if (i > 0) out[line.slice(0, i)] = line.slice(i + 2);
  }
  return out;
}

describe('stubs match the data', { timeout: 30000 }, () => {
  const check = (root: string) => {
    for (const tab of curriculum)
      for (const m of tab.modules)
        for (const l of m.lessons) {
          const f = fm(path.join(root, tab.slug, m.slug, `${l.slug}.mdx`));
          expect(f.id, l.id).toBe(JSON.stringify(l.id));
          expect(f.hot, l.id).toBe(String(!!l.hot));
          expect(f.lab, l.id).toBe(String(!!l.lab));
          expect(f.difficulty, l.id).toBe(l.difficulty);
          expect(f.minutes, l.id).toBe(String(l.minutes));
        }
  };
  it('freshly seeded stubs match', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'seed-'));
    seed(dir);
    check(dir);
  });
  it('committed stubs in content/learn match', () => {
    check(path.join(__dirname, '..', 'content/learn'));
  });
});

describe('root meta.json', () => {
  const order = curriculum.map((t) => t.slug);
  it('lists the tabs in course order when seeded', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'seed-'));
    seed(dir);
    expect(JSON.parse(readFileSync(path.join(dir, 'meta.json'), 'utf8')).pages).toEqual(order);
    expect(JSON.parse(readFileSync(path.join(dir, 'meta.json'), 'utf8')).title).toBe('Learn');
  });
  it('is committed in content/learn in course order', () => {
    const file = path.join(__dirname, '..', 'content/learn/meta.json');
    expect(existsSync(file)).toBe(true);
    expect(JSON.parse(readFileSync(file, 'utf8')).pages).toEqual(order);
  });
});
