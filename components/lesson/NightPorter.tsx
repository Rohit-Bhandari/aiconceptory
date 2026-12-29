'use client';

import { useMemo, useState } from 'react';
import { night, season, type Outcome, type Skills } from '@/lib/nightporter';

const SKILLS: [keyof Skills, string][] = [
  ['memory', 'It remembers where it last saw things'],
  ['check', 'It looks whether the grasp has worked'],
  ['ask', 'It may ask one question first'],
];
const ENDS: [Outcome, string, string][] = [
  ['right', 'Right thing delivered', 'bg-emerald-600/80'],
  ['wrong', '“Done!” – but the wrong thing', 'bg-red-600/80'],
  ['empty', '“Done!” – but the tray is empty', 'bg-red-600/55'],
  ['gave up', 'Says honestly: not managed', 'bg-amber-500/70'],
];
const TRUTH: Record<Outcome, string> = {
  right: 'True. Mrs Lindqvist is reading.',
  wrong: 'Not true. She wanted to read, and got a wine glass.',
  empty: 'Not true. They slipped out of the gripper, and it hasn’t noticed.',
  'gave up': 'Annoying, but true. Somebody can go and help.',
};
export function NightPorter() {
  const [skills, setSkills] = useState<Skills>({ memory: false, check: false, ask: false });
  const [seed, setSeed] = useState(1);
  const all = useMemo(() => season(skills), [skills]);
  const { log, outcome } = night(seed + 2, skills), lies = all.wrong + all.empty, pct = (x: number) => `${Math.round(100 * x)}%`;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">“Bring Mrs Lindqvist her glasses.” <strong>What does the robot need so that this works?</strong> After 18 minutes, she is asleep.</p>
      <fieldset className="mt-3"><legend className="sr-only">Abilities</legend>
        {SKILLS.map(([k, t]) => <label key={k} className="mt-1 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={skills[k]} onChange={(e) => setSkills({ ...skills, [k]: e.target.checked })} /><span>{t}</span></label>)}
      </fieldset>
      <div className="mt-4 space-y-1.5">
        {ENDS.map(([k, t, c]) => (
          <div key={k}>
            <div className="flex justify-between gap-2 text-xs"><span>{t}</span><span data-testid={`ns-${k}`} className="tabular-nums">{pct(all[k])}</span></div>
            <div className="h-3 overflow-hidden rounded bg-fd-muted"><div className={`h-full rounded ${c}`} style={{ width: pct(all[k]) }} /></div>
          </div>
        ))}
      </div>
      <p data-testid="ns-trust" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">Of 100 times that it says “Done!”, <strong>{Math.round((100 * lies) / (lies + all.right))} aren’t true.</strong></p>
      <div className="mt-4 flex items-center justify-between gap-2"><span className="font-medium">Evening {seed}</span><button type="button" className="rounded border border-fd-border px-2.5 py-1 hover:bg-fd-muted" onClick={() => setSeed(seed + 1)}>Next evening</button></div>
      <ol className="m-0 mt-2 list-none space-y-1 p-0">{log.map(([t, x], i) => <li key={i} className="flex gap-2"><span className="w-12 shrink-0 text-right text-xs leading-5 text-fd-muted-foreground tabular-nums">{t} min</span><span>{x}</span></li>)}</ol>
      <p data-testid="ns-truth" className="m-0 mt-2 font-medium">{TRUTH[outcome]}</p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">2,000 evenings, played through each time. Assumed: without asking, it thinks of wine glasses in 3 of 10 cases; looking in a place takes 4 minutes; 1 grasp in 5 fails; it notices 9 of 10 failures; in 1 of 5 cases, somebody has moved the thing since. A question costs 1 minute.</p>
    </figure>
  );
}
