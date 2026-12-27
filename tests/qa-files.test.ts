import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { qaSchema } from '@/lib/qa-schema';
import { curriculum } from '@/scripts/curriculum';

const dir = path.join(__dirname, '..', 'content/qa');
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const lessonIds = new Set(['start-here', ...curriculum.flatMap((t) => t.modules.flatMap((m) => m.lessons.map((l) => l.id)))]);

describe('interview question files', () => {
  it.each(files)('%s is valid and belongs to a real lesson', (file) => {
    const data = qaSchema.parse(JSON.parse(readFileSync(path.join(dir, file), 'utf8')));
    expect(data.lesson).toBe(file.replace(/\.json$/, ''));
    expect(lessonIds.has(data.lesson)).toBe(true);
    expect(new Set(data.questions.map((q) => q.id)).size).toBe(data.questions.length);
  });

  it.each(files.filter((f) => f !== 'start-here.json'))('%s follows the research brief', (file) => {
    const data = qaSchema.parse(JSON.parse(readFileSync(path.join(dir, file), 'utf8')));
    expect(data.researched, 'needs a researched date').toBeTruthy();
    expect(data.questions.length).toBeGreaterThanOrEqual(10);
    expect(data.questions.length).toBeLessThanOrEqual(15);
    for (const tier of ['must', 'often', 'senior'] as const) {
      expect(data.questions.some((q) => q.tier === tier), `has a ${tier} question`).toBe(true);
    }
    for (const q of data.questions) {
      expect(q.sources.length, `${q.id} cites a source`).toBeGreaterThan(0);
      for (const [, page] of JSON.stringify(q).matchAll(/aiconceptory\.vercel\.app\/learn\/([a-z0-9/-]+)/g)) {
        expect(existsSync(path.join(__dirname, '..', 'content/learn', `${page}.mdx`)), `${q.id} links to ${page}`).toBe(true);
      }
      expect(q.followUps.length, `${q.id} has follow-ups`).toBeGreaterThanOrEqual(2);
      // The answer format shows these as raw characters.
      expect(q.question, `${q.id} has no asterisks in the title`).not.toContain('*');
      expect(q.answer.replace(/```[\s\S]*?```/g, ''), `${q.id} has no quote blocks`).not.toMatch(/^> /m);
    }
  });
});
