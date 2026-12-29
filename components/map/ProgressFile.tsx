'use client';

import { useState } from 'react';
import { makeBackup, restoreBackup } from '@/lib/backup';

const button = 'rounded-md border border-fd-border px-3 py-1.5 text-sm font-medium hover:bg-fd-muted focus-within:outline-2 focus-within:outline-fd-ring focus-visible:outline-2 focus-visible:outline-fd-ring';
/** Saves what this browser remembers as a file, and reads it back in. */
export function ProgressFile() {
  const [note, setNote] = useState('');
  const save = () => {
    const b = makeBackup(), url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = `aiconceptory-progress-${b.saved.slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote(`Saved: ${Object.keys(b.progress).length} finished lessons and ${Object.keys(b.practice).length} practised questions.`);
  };
  const read = async (file?: File) => {
    if (!file) return;
    try { const n = restoreBackup(await file.text()); setNote(`Read: ${n.lessons} finished lessons and ${n.questions} practised questions. Nothing was deleted.`); }
    catch (e) { setNote(e instanceof Error ? e.message : 'The file couldn’t be read.'); }
  };
  return (
    <section id="your-progress" aria-labelledby="progress-heading" className="scroll-mt-24 border-b border-fd-border py-10">
      <h2 id="progress-heading" className="m-0 text-2xl font-semibold tracking-tight">Your progress</h2>
      <p className="m-0 mt-2 max-w-[60ch] leading-relaxed text-fd-foreground/85">It’s only stored in this browser. If you clear your browser data, it’s gone. Save it as a file from time to time, or to take it to another computer.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={save}>Save as a file</button>
        <label className={`${button} cursor-pointer`}>Read a file in<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      <p data-testid="progress-note" aria-live="polite" className="m-0 mt-3 min-h-5 text-sm text-fd-muted-foreground">{note}</p>
    </section>
  );
}
