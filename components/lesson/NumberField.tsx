'use client';

import { useEffect, useState } from 'react';

/**
 * A number input that can also be changed from outside (by dragging or a preset button).
 * It keeps its own text while you type, so half-typed values such as "-" or "1." are allowed,
 * and reports only complete numbers.
 */
export function NumberField({
  label,
  value,
  onChange,
  step = 0.5,
  min,
  max,
  className = '',
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
}) {
  const [text, setText] = useState(String(value));

  // Follow changes made elsewhere, unless the text already means the same number.
  useEffect(() => {
    setText((prev) => (Number(prev) === value && prev.trim() !== '' ? prev : String(value)));
  }, [value]);

  return (
    <input
      type="number"
      aria-label={label}
      step={step}
      min={min}
      max={max}
      value={text}
      onChange={(e) => {
        const raw = e.currentTarget.value;
        setText(raw);
        const n = Number(raw);
        if (raw.trim() === '' || !Number.isFinite(n)) return;
        const clamped = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
        onChange(clamped);
      }}
      onBlur={() => setText(String(value))}
      className={`block w-full rounded-md border border-fd-border bg-fd-background px-2 py-1.5 font-mono text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${className}`}
    />
  );
}
