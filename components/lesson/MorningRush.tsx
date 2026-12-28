'use client';

import { useState } from 'react';
import { arrivals, day, PER_CARD, type Rule, type Startup } from '@/lib/morningrush';

const RULES: { id: Rule; label: string }[] = [
  { id: 'always', label: 'Five cards, day and night' },
  { id: 'queue', label: 'React: as soon as a queue forms' },
  { id: 'ahead', label: 'Look ahead: by the usual course of the day' },
];
const STARTUPS: { id: Startup; label: string }[] = [
  { id: 8, label: '8 minutes: from nothing (machine, program, model)' },
  { id: 1, label: '1 minute: from a stored snapshot' },
  { id: 0, label: 'a few seconds: the model is only asleep' },
];
const x = (m: number) => 22 + (m / 1440) * 306;
const y = (cards: number) => 96 - cards * 14;

export function MorningRush() {
  const [rule, setRule] = useState<Rule>('always');
  const [startup, setStartup] = useState<Startup>(8);
  const [least, setLeast] = useState<0 | 1>(0);
  const d = day(rule, startup, least);
  const minutes = Array.from({ length: 288 }, (_, i) => i * 5);
  const need = minutes.map((m) => `${x(m).toFixed(1)},${y(arrivals(m) / PER_CARD).toFixed(1)}`).join(' ');
  const cards = minutes.map((m, i) => `${i ? `H${x(m).toFixed(1)}` : `M${x(m).toFixed(1)} ${y(d.cards[m])}`}V${y(d.cards[m])}`).join('');
  const byDay = d.slow - d.slowAtNight;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">When do cards run?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {RULES.map((r) => (
            <label key={r.id} className="flex items-start gap-2">
              <input type="radio" name="rule" className="mt-0.5" checked={rule === r.id} onChange={() => setRule(r.id)} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0" disabled={rule === 'always'}>
        <legend className={rule === 'always' ? 'font-medium text-fd-muted-foreground' : 'font-medium'}>How long until a new one can answer?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {STARTUPS.map((s) => (
            <label key={s.id} className="flex items-start gap-2">
              <input type="radio" name="startup" className="mt-0.5" checked={startup === s.id} onChange={() => setStartup(s.id)} />
              {s.label}
            </label>
          ))}
          <label className="flex items-start gap-2 pt-1">
            <input type="checkbox" className="mt-0.5" checked={least === 1} onChange={(e) => setLeast(e.target.checked ? 1 : 0)} />
            One card is always left on
          </label>
        </div>
      </fieldset>
      <svg viewBox="0 0 334 112" className="mt-4 w-full" role="img" aria-label={`Cards that are on during the day, compared with what the questions need. ${Math.round(d.hours)} card hours.`}>
        {[0, 2, 4, 6].map((c) => (
          <g key={c}>
            <line x1={22} x2={328} y1={y(c)} y2={y(c)} className="stroke-fd-border" strokeWidth={0.6} />
            <text x={12} y={y(c) + 3} fontSize={8} className="fill-fd-muted-foreground">{c}</text>
          </g>
        ))}
        {[0, 6, 9, 12, 18].map((h) => (
          <text key={h} x={x(h * 60)} y={108} fontSize={8} className="fill-fd-muted-foreground">{h}:00</text>
        ))}
        <polygon points={`22,96 ${need} 328,96`} className="fill-fd-primary" opacity={0.3} />
        <path d={cards} fill="none" className="stroke-fd-foreground" strokeWidth={1.4} />
      </svg>
      <p className="m-0 text-xs text-fd-muted-foreground">Line: cards that are on. Area: cards that the questions of this minute need.</p>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong className="tabular-nums">{Math.round(d.euros)} euros a day.</strong>{' '}
        {d.slow === 0
          ? 'Nobody waits for a minute or longer.'
          : `${byDay.toLocaleString('en-GB')} people wait by day and ${d.slowAtNight} at night, up to ${d.longest} minute${d.longest === 1 ? '' : 's'}.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Invented day with {d.asked.toLocaleString('en-GB')} questions. A card answers {PER_CARD} a minute and costs 2.50 euros an hour, also while it is starting. A sleeping card only saves money if somebody else can use it.
      </p>
    </figure>
  );
}
