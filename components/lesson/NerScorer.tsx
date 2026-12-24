'use client';

import { useState } from 'react';
import { scoreTags, spans } from '@/lib/ner';

const WORDS = ['Sarah', 'Connor', 'joined', 'Tata', 'Motors', 'in', 'New', 'Delhi', 'on', 'Monday'];
const GOLD = ['B-PER', 'I-PER', 'O', 'B-ORG', 'I-ORG', 'O', 'B-LOC', 'I-LOC', 'O', 'O'];
const TAGS = ['O', 'B-PER', 'I-PER', 'B-ORG', 'I-ORG', 'B-LOC', 'I-LOC'];
const COLOR: Record<string, string> = { PER: '#2563eb', ORG: '#7c3aed', LOC: '#0f766e' };

const PRESETS: { name: string; pred: string[]; note: string }[] = [
  { name: 'All correct', pred: GOLD, note: 'Every type, start and end matches.' },
  {
    name: 'Cut short',
    pred: ['B-PER', 'O', 'O', 'B-ORG', 'I-ORG', 'O', 'B-LOC', 'I-LOC', 'O', 'O'],
    note: 'One wrong word, but it costs twice: "Sarah" is a wrong prediction, and "Sarah Connor" is missed.',
  },
  {
    name: 'Wrong type',
    pred: ['B-PER', 'I-PER', 'O', 'B-PER', 'I-PER', 'O', 'B-LOC', 'I-LOC', 'O', 'O'],
    note: 'The boundaries of "Tata Motors" are right, but the type is wrong, so it scores nothing.',
  },
  {
    name: 'Split in two',
    pred: ['B-PER', 'I-PER', 'O', 'B-ORG', 'I-ORG', 'O', 'B-LOC', 'B-LOC', 'O', 'O'],
    note: 'B- on "Delhi" starts a new entity, so one place became two wrong ones.',
  },
  { name: 'Says O to everything', pred: WORDS.map(() => 'O'), note: 'It found nothing, yet 4 of 10 words are "right". In longer texts, where most words are O, this useless model can pass 80%.' },
];

const pct = (x: number) => `${Math.round(100 * x)}%`;
const phrase = (s: { start: number; end: number }) => WORDS.slice(s.start, s.end).join(' ');

export function NerScorer() {
  const [pred, setPred] = useState(PRESETS[1].pred);
  const preset = PRESETS.find((p) => p.pred.every((t, i) => t === pred[i]));
  const r = scoreTags(GOLD, pred);
  const right = new Set(spans(GOLD).map((s) => `${s.type}:${s.start}:${s.end}`));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Play the model: pick a typical mistake or change any predicted tag, and compare the score by word with the score by entity.</p>
      <div className="mt-3 flex flex-wrap gap-1 text-sm">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={preset === p}
            onClick={() => setPred(p.pred)}
            className="rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {WORDS.map((w, i) => {
          const type = pred[i].slice(2);
          return (
            <div key={i} className="rounded border border-fd-border p-2 text-sm" style={{ borderTop: `3px solid ${type ? COLOR[type] : 'transparent'}` }}>
              <span className="font-semibold">{w}</span>
              <span className="block text-xs text-fd-muted-foreground">true: {GOLD[i]}</span>
              <select
                aria-label={`Predicted tag for ${w}`}
                value={pred[i]}
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  setPred((old) => old.map((t, j) => (j === i ? v : t)));
                }}
                className={`mt-1 w-full rounded border bg-fd-background px-1 py-0.5 text-xs ${pred[i] === GOLD[i] ? 'border-fd-border' : 'border-2 border-fd-foreground font-semibold'}`}
              >
                {TAGS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
      <p className="m-0 mt-3 text-sm">
        Predicted entities:{' '}
        {r.predicted.length
          ? r.predicted.map((s, i) => (
              <span key={i}>
                {i ? ', ' : ''}
                {phrase(s)} ({s.type}, {right.has(`${s.type}:${s.start}:${s.end}`) ? 'right' : 'wrong'})
              </span>
            ))
          : 'none'}
        .
      </p>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 text-sm tabular-nums sm:grid-cols-4">
        {(
          [
            ['Words tagged right', r.wordAccuracy],
            ['Entity precision', r.precision],
            ['Entity recall', r.recall],
            ['Entity F1', r.f1],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-fd-muted-foreground">{k}</dt>
            <dd className="m-0 text-lg font-semibold" data-testid={k}>
              {pct(v)}
            </dd>
          </div>
        ))}
      </dl>
      <p role="status" className="m-0 mt-2 text-sm">
        {preset ? preset.note : `${r.correct} of ${r.gold.length} true entities found exactly, from ${r.predicted.length} predicted.`}
      </p>
    </figure>
  );
}
