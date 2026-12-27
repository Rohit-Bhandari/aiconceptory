'use client';

import { useState } from 'react';
import { PROGRAMS, finds, type Place } from '@/lib/whoreadsit';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';

function Choice({ label, value, options, onChange }: { label: string; value: Place; options: [Place, string][]; onChange: (p: Place) => void }) {
  return (
    <div className="mt-2">
      <p className="m-0 text-xs text-fd-muted-foreground">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label={label}>
        {options.map(([key, text]) => (
          <button key={key} type="button" className={button} aria-pressed={value === key} onClick={() => onChange(key)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

const Mark = ({ ok }: { ok: boolean }) => <strong style={{ color: ok ? '#15803d' : '#dc2626' }}>{ok ? '✓ found' : '✗ missing'}</strong>;

export function WhoReadsIt() {
  const [rules, setRules] = useState<Place>('claude');
  const [skills, setSkills] = useState<Place>('claude');
  const [setting, setSetting] = useState(false);
  const rows = PROGRAMS.map((p) => ({ p, ...finds(p, rules, skills, setting) }));
  const good = rows.filter((r) => r.rules && r.skills).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Who finds the rules and the skills?</p>
      <Choice
        label="The rules of the office stand in"
        value={rules}
        onChange={setRules}
        options={[
          ['claude', 'CLAUDE.md'],
          ['agents', 'AGENTS.md'],
          ['both', 'AGENTS.md, and CLAUDE.md points to it'],
        ]}
      />
      <Choice
        label="The skills lie in"
        value={skills}
        onChange={setSkills}
        options={[
          ['claude', '.claude/skills'],
          ['agents', '.agents/skills'],
          ['both', 'both (one is a link)'],
        ]}
      />
      <label className="mt-3 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={setting} onChange={(e) => setSetting(e.target.checked)} />
        Tell Gemini CLI once to read AGENTS.md
      </label>
      <table className="mt-3 w-full border-collapse text-left text-xs">
        <thead>
          <tr>
            <th className="py-1 font-medium">Program</th>
            <th className="py-1 font-medium">Rules</th>
            <th className="py-1 font-medium">Skills</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.p} className="border-t border-fd-border">
              <td className="py-1">{r.p}</td>
              <td className="py-1">
                <Mark ok={r.rules} />
              </td>
              <td className="py-1">
                <Mark ok={r.skills} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="score" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {good} of 4 programs find everything.
      </p>
      <figcaption className="mt-2 text-xs text-fd-muted-foreground">Inside a project, default settings, December 2026. This changes often: check it in the instructions of your program.</figcaption>
    </figure>
  );
}
