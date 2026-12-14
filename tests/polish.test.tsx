// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react';
import { QAReveal } from '@/components/lesson/QAReveal';
import { OpenInColab } from '@/components/lesson/OpenInColab';
import { VideoEmbed } from '@/components/lesson/VideoEmbed';
import { qaSchema } from '@/lib/qa-schema';
import { gitConfig } from '@/lib/shared';
import { Mermaid } from '@/components/lesson/Mermaid';

vi.mock('next-themes', () => ({ useTheme: () => ({ resolvedTheme: 'light' }) }));
vi.mock('mermaid', () => ({
  default: {
    initialize: () => {},
    render: async () => {
      throw new Error('boom');
    },
  },
}));

const base = {
  lesson: 'x',
  questions: [
    { id: 'q1', tier: 'must', question: 'What is a learning rate?', tests: 't', answer: 'The step size.' },
  ],
};

describe('QAReveal researched line', () => {
  it('omits the researched line when no date is given', () => {
    render(<QAReveal data={qaSchema.parse(base)} />);
    expect(screen.queryByText(/last researched/i)).toBeNull();
    expect(screen.getByText(/Try answering/)).toBeTruthy();
    cleanup();
  });

  it('shows the researched line when a date is given', () => {
    render(<QAReveal data={qaSchema.parse({ ...base, researched: '2026-12-13' })} />);
    expect(screen.getByText(/last researched/i)).toBeTruthy();
    cleanup();
  });
});

describe('QAReveal answer paragraphs', () => {
  it('splits an answer on blank lines into separate paragraphs', () => {
    const data = qaSchema.parse({
      ...base,
      questions: [{ ...base.questions[0], answer: 'First idea.\n\nSecond idea.' }],
    });
    const { container } = render(<QAReveal data={data} />);
    fireEvent.click(screen.getByRole('button', { name: /learning rate/i }));
    const paragraphs = [...container.querySelectorAll('p')].map((p) => p.textContent);
    expect(paragraphs).toContain('First idea.');
    expect(paragraphs).toContain('Second idea.');
    cleanup();
  });
});

describe('OpenInColab', () => {
  it('builds the link from the repo config', () => {
    render(<OpenInColab notebook="notebooks/a.ipynb" />);
    const href = screen.getByRole('link', { name: /open in colab/i }).getAttribute('href');
    expect(href).toBe(
      `https://colab.research.google.com/github/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/notebooks/a.ipynb`,
    );
    cleanup();
  });
});

describe('VideoEmbed poster', () => {
  it('does not send a referrer when loading the poster', () => {
    const { container } = render(<VideoEmbed id="abc" title="t" />);
    expect(container.querySelector('img')!.getAttribute('referrerpolicy')).toBe('no-referrer');
    cleanup();
  });
});

describe('Mermaid', () => {
  it('reserves space while loading and falls back to the source on failure', async () => {
    const { container } = render(<Mermaid chart={'flowchart LR\n A-->B'} />);
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    await waitFor(() => expect(container.querySelector('pre')).not.toBeNull());
    expect(container.querySelector('pre')!.textContent).toContain('A-->B');
    cleanup();
  });
});
