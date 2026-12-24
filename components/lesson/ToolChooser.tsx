'use client';

import { useState } from 'react';
import { advise, type Project } from '@/lib/tool-choice';

const QUESTIONS: { key: keyof Project; text: string }[] = [
  { key: 'facts', text: 'Do the answers need facts that the model cannot know (private or very new)?' },
  { key: 'small', text: 'Do all these facts fit on a few pages, and rarely change?' },
  { key: 'promptFails', text: 'Does a good prompt with examples still miss the format, tone or way of working?' },
  { key: 'examples', text: 'Do you have a few hundred good examples of the answers you want?' },
  { key: 'volume', text: 'Are there so many requests that price or waiting time matters?' },
];

export const PROJECTS: { name: string; project: Project }[] = [
  { name: 'Company handbook bot', project: { facts: true, small: false, promptFails: false, examples: false, volume: false } },
  { name: 'Meeting summaries', project: { facts: false, small: false, promptFails: false, examples: false, volume: false } },
  { name: 'Sort 5 million tickets', project: { facts: false, small: false, promptFails: false, examples: true, volume: true } },
  { name: 'Medical letters in house style', project: { facts: true, small: false, promptFails: true, examples: true, volume: false } },
];
const COLORS = { Prompt: '#2563eb', Search: '#15803d', 'Fine-tune': '#b45309', Collect: '#6b7280' };

export function ToolChooser() {
  const [project, setProject] = useState<Project>(PROJECTS[0].project);
  const { title, steps } = advise(project);
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
  const same = (a: Project) => QUESTIONS.every(({ key }) => a[key] === project[key]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Pick a project, or answer the questions for your own:</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Project">
        {PROJECTS.map((x) => (
          <button key={x.name} type="button" aria-pressed={same(x.project)} onClick={() => setProject(x.project)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {QUESTIONS.map(({ key, text }) => {
          const off = key === 'small' && !project.facts;
          return (
            <li key={key} className={`flex items-start justify-between gap-3 ${off ? 'opacity-50' : ''}`}>
              <span>{text}</span>
              <span className="flex shrink-0 gap-1" role="group" aria-label={text}>
                {[true, false].map((v) => (
                  <button key={String(v)} type="button" disabled={off} aria-pressed={!off && project[key] === v} onClick={() => setProject({ ...project, [key]: v })} className={button}>
                    {v ? 'Yes' : 'No'}
                  </button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      <div role="status" data-testid="tool-chooser" className="mt-5 border-t border-fd-border pt-4">
        <p className="m-0 text-lg font-semibold">{title}</p>
        <ol className="m-0 mt-2 list-none space-y-2 p-0">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-2">
              <span className="h-fit w-20 shrink-0 rounded px-1.5 py-0.5 text-center text-xs font-semibold text-white" style={{ background: COLORS[s.tool] }}>
                {s.tool}
              </span>
              <span>{s.why}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Rules of thumb, not laws. Measure after each step, and stop when the result is good enough.</p>
    </figure>
  );
}
