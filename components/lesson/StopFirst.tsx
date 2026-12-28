'use client';

import { useState } from 'react';
import { incident, type Cause, type Move, type Notice } from '@/lib/stopfirst';

const NOTICES: { id: Notice; label: string }[] = [
  { id: 'complaints', label: 'Passengers complain, and the third complaint is taken seriously' },
  { id: 'evening', label: 'Somebody reads 50 conversations every evening' },
  { id: 'live', label: 'A check compares every promise about money with the rules' },
];
const MOVES: { id: Move; label: string }[] = [
  { id: 'search', label: 'Find the cause, then repair it' },
  { id: 'back', label: 'Go back to yesterday\'s version' },
  { id: 'topic', label: 'Hand only the topic "refunds" to people' },
  { id: 'off', label: 'Switch the whole assistant off' },
];
const CAUSES: { id: Cause; label: string }[] = [
  { id: 'ours', label: 'Our own new prompt' },
  { id: 'provider', label: 'The provider changed something' },
];
const END = 335;
const x = (m: number) => 8 + (m / END) * 318;
const clock = (m: number) => `${14 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

export function StopFirst() {
  const [notice, setNotice] = useState<Notice>('complaints');
  const [move, setMove] = useState<Move>('search');
  const [cause, setCause] = useState<Cause>('ours');
  const r = incident(notice, move, cause);
  const group = <T extends string>(name: string, title: string, options: { id: T; label: string }[], value: T, set: (v: T) => void) => (
    <fieldset className="m-0 mt-3 border-0 p-0 first:mt-0">
      <legend className="font-medium">{title}</legend>
      <div className="mt-1 space-y-1 text-xs">
        {options.map((o) => (
          <label key={o.id} className="flex items-start gap-2">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.id} onChange={() => set(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {group('notice', 'How do you notice it?', NOTICES, notice, setNotice)}
      {group('move', 'What do you do first?', MOVES, move, setMove)}
      {group('cause', 'And what was it really? (You only find out later.)', CAUSES, cause, setCause)}
      <svg viewBox="0 0 334 66" className="mt-4 w-full" role="img" aria-label={`Wrong answers from 14:00 to ${clock(r.stopped)}, repaired at ${clock(r.repaired)}`}>
        <rect x={x(0)} y={16} width={x(r.stopped) - x(0)} height={16} className="fill-fd-primary" opacity={0.55} />
        <rect x={x(r.stopped)} y={16} width={Math.max(0, x(r.repaired) - x(r.stopped))} height={16} className="fill-fd-muted-foreground" opacity={0.25} />
        <line x1={x(r.noticed)} x2={x(r.noticed)} y1={11} y2={37} className="stroke-fd-foreground" strokeWidth={1.4} />
        <text x={Math.min(290, x(r.noticed) + 3)} y={9} fontSize={8} className="fill-fd-foreground">noticed</text>
        <line x1={x(0)} x2={x(END)} y1={42} y2={42} className="stroke-fd-border" strokeWidth={0.8} />
        {[0, 60, 120, 180, 240, 300].map((m) => (
          <text key={m} x={x(m)} y={53} fontSize={8} className="fill-fd-muted-foreground">{clock(m)}</text>
        ))}
      </svg>
      <p className="m-0 text-xs text-fd-muted-foreground">Coloured: wrong promises go out. Grey: stopped, but not yet repaired.</p>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong className="tabular-nums">{r.wrong} passengers got a wrong promise.</strong> It stopped at {clock(r.stopped)}.{' '}
        {r.byHand ? `Until ${clock(r.repaired)}, people answered ${r.byHand} questions by hand.` : 'Nobody had to step in by hand.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Invented numbers: the mistake begins at 14:00. 12 questions a minute, 3 of them about refunds, and every fifth of those is answered wrongly. Finding the cause takes 45 minutes, repairing and testing 30.
      </p>
    </figure>
  );
}
