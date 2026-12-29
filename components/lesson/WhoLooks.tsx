'use client';

import { useState } from 'react';
import { answer, isRight, ITEMS, score, type Model, type View } from '@/lib/wholooks';

const VIEWS: [View, string][] = [['usual', 'Usual pictures'], ['none', 'No picture at all'], ['odd', 'Odd pictures']];
const MODELS: Model[] = ['A', 'B', 'C'];

function Pic({ id, view }: { id: string; view: View }) {
  if (view === 'none') return <svg viewBox="0 0 48 48" className="size-12 shrink-0" role="img" aria-label="No picture"><rect x="1" y="1" width="46" height="46" rx="4" fill="none" stroke="currentColor" strokeOpacity=".35" strokeDasharray="4 3" /></svg>;
  const odd = view === 'odd';
  const it = ITEMS.find((x) => x.id === id)!;
  const hand = (deg: number, len: number) => <line x1="24" y1="24" x2={24 + len * Math.sin((deg * Math.PI) / 180)} y2={24 - len * Math.cos((deg * Math.PI) / 180)} stroke="#263238" strokeWidth="2.5" strokeLinecap="round" />;
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0 rounded" role="img" aria-label={`${id}: ${odd ? it.odd : it.usual}`}>
      <rect width="48" height="48" rx="4" fill="#f6f1e6" />
      {id === 'banana' && <path d="M9 12c2 16 14 26 30 23 2-1 2-4 0-4C28 32 18 25 14 11c-1-3-5-2-5 1z" fill={odd ? '#3b76c4' : '#f0c02e'} stroke="#263238" />}
      {id === 'dog' && <g fill="#8a5a3b"><rect x="9" y="19" width="26" height="11" rx="5" /><circle cx="37" cy="16" r="6" /><rect x="32" y="8" width="4" height="8" rx="2" /><path d="M10 21 4 13" stroke="#8a5a3b" strokeWidth="3" strokeLinecap="round" />{(odd ? [10, 15.5, 21, 26.5, 32] : [11, 16, 26, 31]).map((x) => <rect key={x} x={x} y="28" width="3" height="12" />)}</g>}
      {id === 'clock' && <g><circle cx="24" cy="24" r="19" fill="#fff" stroke="#263238" strokeWidth="2" />{[0, 90, 180, 270].map((d) => <line key={d} x1="24" y1="7.5" x2="24" y2="11" stroke="#263238" strokeWidth="2" transform={`rotate(${d} 24 24)`} />)}{odd ? <>{hand(137.5, 9)}{hand(210, 14)}</> : <>{hand(305, 9)}{hand(60, 14)}</>}</g>}
      {id === 'sign' && <g><polygon points="16,5 32,5 43,16 43,32 32,43 16,43 5,32 5,16" fill="#c0392b" /><text x="24" y="28.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#fff">{odd ? 'SOUP' : 'STOP'}</text></g>}
      {id === 'rings' && (odd ? [[10, 20], [21, 20], [32, 20], [15.5, 28], [26.5, 28], [37.5, 28]] : [[12, 20], [24, 20], [36, 20], [18, 28], [30, 28]]).map(([x, y]) => <circle key={x} cx={x} cy={y} r="6.5" fill="none" stroke="#263238" strokeWidth="1.8" />)}
      {id === 'light' && <g><rect x="15" y="4" width="18" height="40" rx="5" fill="#263238" />{(odd ? ['#3fa45b', '#f0c02e', '#c0392b'] : ['#c0392b', '#f0c02e', '#3fa45b']).map((c, i) => <circle key={c} cx="24" cy={12 + i * 12} r="4.8" fill={c} />)}</g>}
    </svg>
  );
}

export function WhoLooks() {
  const [view, setView] = useState<View>('usual');
  const verdict = {
    usual: ['Six out of six, three times.', 'By this test, you would buy the cheapest one. Which of them looks at the pictures? You can’t tell.'],
    none: ['B and C answer all the same.', 'There is nothing to see, and they sound just as certain as before. A says so. But does that prove that B and C never look?'],
    odd: ['Now you can see it.', 'A looks. B recites what is usual. C reads colours and writing, but doesn’t count and can’t tell the time.'],
  }[view];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Three models, the same six questions. <strong>Which one looks at the picture?</strong></p>
      <fieldset className="m-0 mt-2 border-0 p-0">
        <legend className="sr-only">What do the models get to see?</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {VIEWS.map(([v, label]) => (
            <label key={v} className="flex items-center gap-1.5"><input type="radio" name="wl-v" checked={view === v} onChange={() => setView(v)} />{label}</label>
          ))}
        </div>
      </fieldset>
      <ul className="m-0 mt-3 list-none space-y-2 p-0">
        {ITEMS.map((it) => (
          <li key={it.id} className="flex gap-3">
            <Pic id={it.id} view={view} />
            <div className="min-w-0 flex-1">
              <div>{it.ask}</div>
              <div className="mt-0.5 grid grid-cols-3 gap-2">
                {MODELS.map((m) => {
                  const ok = isRight(m, it, view);
                  return <span key={m} className={ok ? '' : 'text-red-700 dark:text-red-400'}><span className="text-fd-muted-foreground">{m}:</span> {answer(m, it, view)}<span className="sr-only">{ok ? ' (right)' : ' (wrong)'}</span>{ok ? '' : ' ✗'}</span>;
                })}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {MODELS.map((m) => (
          <div key={m} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">Model {m}</dt>
            <dd className="m-0 font-medium tabular-nums">{score(m, view)} of 6</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">The models are invented. Without a picture, the only right answer is that there is none.</p>
    </figure>
  );
}
