'use client';

import { useState } from 'react';
import { firstBroken, log, matchesNote, note, type Trick } from '@/lib/tamperlog';

const TRICKS: { id: Trick; label: string }[] = [
  { id: 'none', label: 'Change nothing' },
  { id: 'edit', label: 'Loan 812: turn the "no" into a "yes"' },
  { id: 'rebuild', label: 'The same, and calculate all the fingerprints after it again' },
  { id: 'cut', label: 'Delete the last two lines' },
];

export function TamperLog() {
  const [trick, setTrick] = useState<Trick>('none');
  const [outside, setOutside] = useState(false);
  const lines = log(trick);
  const broken = firstBroken(lines);
  const caught = broken >= 0 || (outside && !matchesNote(lines));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">You are allowed to write to the log. Which trick do you try?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {TRICKS.map((t) => (
            <label key={t.id} className="flex items-start gap-2">
              <input type="radio" name="tamper" className="mt-0.5" checked={trick === t.id} onChange={() => setTrick(t.id)} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-start gap-2 border-t border-fd-border pt-3 text-xs">
        <input type="checkbox" className="mt-0.5" checked={outside} onChange={(e) => setOutside(e.target.checked)} />
        In the evening, another department notes down the number of lines and the last fingerprint
      </label>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Line in the log</th>
            <th className="py-1 text-right font-normal">Fingerprint</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} className="border-t border-fd-border">
              <td className="py-1 pr-2">{l.text}</td>
              <td className={`py-1 text-right font-mono ${i === broken ? 'font-medium text-red-700 dark:text-red-400' : ''}`}>
                {l.print.slice(0, 8)}
                {i === broken && ' does not fit'}
              </td>
            </tr>
          ))}
          {outside && (
            <tr className="border-t-2 border-fd-border">
              <td className="py-1 pr-2">Note in the other department: {note().count} lines</td>
              <td className="py-1 text-right font-mono">{note().print.slice(0, 8)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p
        data-testid="verdict"
        aria-live="polite"
        className={`m-0 mt-3 rounded border border-fd-border p-2 ${trick === 'none' ? '' : caught ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}
      >
        {trick === 'none' && 'The log is all right, and every check says so.'}
        {trick === 'edit' && 'Caught. The text of line 2 no longer fits its fingerprint.'}
        {trick !== 'none' && trick !== 'edit' && !caught && 'Not noticed! Every line fits the one before. The log looks perfect.'}
        {trick === 'rebuild' && caught && 'Caught. The log fits together, but its last fingerprint is not the one in the note.'}
        {trick === 'cut' && caught && 'Caught. The note says five lines, and only three are there.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Fingerprint = SHA-256 of the previous fingerprint and this line. Only the first 8 of 64 characters are shown.
      </p>
    </figure>
  );
}
