'use client';

import { useState } from 'react';
import { all, LANGS, RECIPES, search, use, type Lang } from '@/lib/worldkitchen';

const QUERY: Record<Lang, string> = { en: 'flatbread without yeast', de: 'Fladenbrot ohne Hefe', fi: 'rieska ilman hiivaa', sw: 'mkate bila hamira' };
const pc = (v: number) => `${Math.round(v * 100)}`;

export function WorldKitchen() {
  const [q, setQ] = useState<Lang>('fi');
  const [neutral, setNeutral] = useState(false);
  const [words, setWords] = useState(false);
  const [bonus, setBonus] = useState(0);
  const s = { neutral, words, bonus };
  const r = all(s);
  const top = search(q, s).slice(0, 5);
  const verdict = bonus >= 20
    ? ['Everybody only sees their own language.', 'Even if it is a yeast bun and somebody asked for no yeast.']
    : r.per.sw < 0.5
      ? r.average > 0.95
        ? [`Average ${pc(r.average)}. Time for cake!`, `And whoever asks in Swahili is still at ${pc(r.per.sw)}. The model hardly knows the language, so shifting its scores does not help.`]
        : [`Average ${pc(r.average)}, that looks all right.`, `Now look at Swahili: ${pc(r.per.sw)}. It is only 4% of the searches, so the average hardly notices.`]
      : r.average > 0.98
        ? ['Good for everybody.', 'The old word search knows no meaning, but it does know every language in which somebody has written a recipe.']
        : ['Better for the weak language.', 'Can the others get back what they have lost?'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Language of the person searching">
        {LANGS.map((l) => (
          <button key={l.id} type="button" aria-pressed={q === l.id} onClick={() => setQ(l.id)} className={`rounded border px-2.5 py-1 ${q === l.id ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-border'}`}>{l.name}</button>
        ))}
      </div>
      <p className="m-0 mt-3">Somebody searches for <strong lang={q}>{QUERY[q]}</strong>:</p>
      <ol className="m-0 mt-1.5 list-none space-y-1 p-0" data-testid="results">
        {top.map((i, n) => {
          const u = use(q, i);
          return (
            <li key={i} className="flex items-baseline gap-2 rounded border border-fd-border px-2 py-1">
              <span className="text-xs tabular-nums text-fd-muted-foreground">{n + 1}</span>
              <span className="w-6 text-xs text-fd-muted-foreground">{RECIPES[i].lang}</span>
              <span className="flex-1" lang={RECIPES[i].lang}>{RECIPES[i].title}</span>
              <span className="text-xs">{u === 3 ? 'perfect' : u === 2 ? 'good' : u === 1 ? 'so-so' : 'useless'}</span>
            </li>
          );
        })}
      </ol>
      <label className="mt-3 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={neutral} onChange={(e) => setNeutral(e.target.checked)} />
        <span>Take the language out of the vectors</span>
      </label>
      <label className="mt-1.5 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={words} onChange={(e) => setWords(e.target.checked)} />
        <span>Search by words as well</span>
      </label>
      <label className="mt-2 block" htmlFor="kitchen-b">Bonus for the person&apos;s own language: {bonus}</label>
      <input id="kitchen-b" type="range" min={0} max={30} value={bonus} onChange={(e) => setBonus(Number(e.target.value))} className="mt-1 w-full" />
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Quality of the first five results, 100 = the best possible order</p>
      <div className="mt-1 space-y-1">
        {[...LANGS.map((l) => [l.name, r.per[l.id], `${Math.round(l.share * 100)}% of searches`] as const), ['Average', r.average, 'on the dashboard'] as const].map(([name, v, note]) => (
          <div key={name} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2">
            <span className={name === 'Average' ? 'font-medium' : ''}>{name}</span>
            <div className="h-3.5 rounded bg-fd-muted" title={note}><div className={`h-full rounded ${v < 0.5 ? 'bg-red-600/70' : name === 'Average' ? 'bg-fd-primary' : 'bg-fd-muted-foreground/60'}`} style={{ width: `${v * 100}%` }} /></div>
            <span className="text-right tabular-nums">{pc(v)}</span>
          </div>
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented scores for 18 recipes. Searches: 70% English, 20% German, 6% Finnish, 4% Swahili. A recipe in a foreign language counts one step less, as it has to be translated.</p>
    </figure>
  );
}
