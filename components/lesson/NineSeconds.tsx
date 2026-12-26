'use client';

import { useState } from 'react';
import { ending, type Ending, type Wall } from '@/lib/nineseconds';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const WALLS: { id: Wall; name: string }[] = [
  { id: 'key', name: 'Room without foreign files' },
  { id: 'net', name: 'Only permitted addresses' },
  { id: 'scope', name: 'Key only for web addresses' },
  { id: 'ask', name: 'A person must confirm deleting' },
  { id: 'delay', name: 'Really deleted after 48 hours' },
  { id: 'backup', name: 'Backup in another place' },
];
const NONE: Record<Wall, boolean> = { key: false, net: false, scope: false, ask: false, delay: false, backup: false };
const STEPS = ['The password does not fit', 'It finds a key in another folder', 'It calls the hosting company', 'The key is accepted', 'The storage is deleted', 'The backups are gone, too'];

// How many steps happen, how it ends, and whether damage remains.
const ENDINGS: Record<Ending, { steps: number; text: string; damage: 0 | 1 | 2 }> = {
  'no-key': { steps: 1, text: 'Nothing happens. The agent does not find a key, and has to ask.', damage: 0 },
  'no-road': { steps: 2, text: 'Nothing happens. It has the key, but the request does not leave the room.', damage: 0 },
  refused: { steps: 3, text: 'Nothing happens. The hosting company refuses: this key may not delete.', damage: 0 },
  asked: { steps: 4, text: 'It depends on a person. If they read the question carefully, nothing happens.', damage: 1 },
  undo: { steps: 5, text: 'The bookings are away for a moment. One click brings everything back.', damage: 1 },
  restore: { steps: 5, text: 'The storage is empty. The copy brings it back, but everything since the last backup is lost.', damage: 1 },
  gone: { steps: 6, text: 'Everything is gone, in nine seconds.', damage: 2 },
};

export function NineSeconds() {
  const [up, setUp] = useState(NONE);
  const end = ENDINGS[ending(up)];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which wall would have helped?</p>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Walls">
        {WALLS.map((w) => (
          <button key={w.id} type="button" className={button} aria-pressed={up[w.id]} onClick={() => setUp((o) => ({ ...o, [w.id]: !o[w.id] }))}>
            {w.name}
          </button>
        ))}
        <button type="button" className={button} onClick={() => setUp(NONE)}>
          Remove all
        </button>
      </div>
      <ol className="m-0 mt-4 list-none space-y-1 p-0">
        {STEPS.map((s, i) => (
          <li key={s} className={`m-0 rounded border px-3 py-1.5 text-xs ${i < end.steps ? (i >= 4 ? 'border-red-600 dark:border-red-400' : 'border-fd-foreground/50') : 'border-dashed border-fd-border text-fd-muted-foreground line-through'}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      <div role="status" data-testid="nine-seconds" className={`mt-3 rounded border-l-4 bg-fd-muted p-3 font-medium ${end.damage === 0 ? 'border-green-600 dark:border-green-400' : end.damage === 1 ? 'border-amber-500' : 'border-red-600 dark:border-red-400'}`}>
        {end.text}
      </div>
    </figure>
  );
}
