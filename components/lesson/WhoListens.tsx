'use client';

import { useMemo, useState } from 'react';
import { ACTIONS, SENTENCES, train, type Lessons, type Sentence } from '@/lib/wholistens';

const LESSONS: [keyof Lessons, string][] = [
  ['every', 'All three tasks were shown in every kitchen'],
  ['synonyms', 'The same task was also named differently'],
  ['nothing', 'Also shown: nobody says anything, so ask'],
];
export function WhoListens() {
  const [lessons, setLessons] = useState<Lessons>({ every: false, synonyms: false, nothing: false });
  const [say, setSay] = useState<Sentence>('known');
  const model = useMemo(() => train(lessons), [lessons]);
  const p = model.ask(say), { wants } = SENTENCES[say], top = p.indexOf(Math.max(...p)), sure = p[top] >= 0.8;
  const passed = (Object.keys(SENTENCES) as Sentence[]).filter((s) => model.ask(s)[SENTENCES[s].wants] >= 0.8).length;
  const verdict = !sure
    ? ['It wavers.', say === 'none' ? 'Nobody has told it what to do in this case, so it guesses.' : 'It half recognises the wish, and is half guessing.']
    : top === wants
      ? ['It does what was said.', say === 'known' && !lessons.every ? 'But is that because of the words? Try another sentence.' : 'This time, the words have decided.']
      : top === 3
        ? ['It asks, although the wish was clear.', 'It doesn’t know the word. That is annoying, but harmless.']
        : [`It ${ACTIONS[top]}, and is ${Math.round(100 * p[top])}% sure.`, 'In this kitchen, it has never seen anything else. The picture was enough for it, so it never learned to listen.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Bruno’s kitchen. In training, this is where the <strong>stove</strong> was switched on. <strong>What does the robot do when he says something?</strong></p>
      <fieldset className="mt-3"><legend className="font-medium">Bruno says:</legend>
        <div className="mt-1 grid gap-y-1 sm:grid-cols-2">{(Object.keys(SENTENCES) as Sentence[]).map((s) => <label key={s} className="flex items-center gap-1.5"><input type="radio" name="wl-s" checked={say === s} onChange={() => setSay(s)} />{SENTENCES[s].text}</label>)}</div>
      </fieldset>
      <fieldset className="mt-3"><legend className="font-medium">How was it trained?</legend>
        {LESSONS.map(([k, t]) => <label key={k} className="mt-1 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={lessons[k]} onChange={(e) => setLessons({ ...lessons, [k]: e.target.checked })} /><span>{t}</span></label>)}
      </fieldset>
      <div className="mt-4 space-y-1.5">
        {ACTIONS.map((a, i) => (
          <div key={a} className="flex items-center gap-2">
            <span className="w-36 shrink-0 text-xs">{a}{i === wants && <strong> ✓</strong>}</span>
            <span className="h-4 flex-1 overflow-hidden rounded bg-fd-muted"><span className={`block h-full rounded ${i === wants ? 'bg-emerald-600/80' : 'bg-red-600/70'}`} style={{ width: `${100 * p[i]}%` }} /></span>
            <span className="w-9 text-right text-xs tabular-nums">{Math.round(100 * p[i])}%</span>
          </div>
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p data-testid="passed" className="m-0 mt-2">With this training, it gets <strong>{passed} of the 5</strong> sentences right. ({model.count} kinds of demonstration)</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">A tiny model that is really trained anew each time you tick something. It sees one of three kitchens and hears nine words. The ✓ marks what Bruno wants. “Right” means: at least 80% sure of it.</p>
    </figure>
  );
}
