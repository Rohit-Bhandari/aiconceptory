import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { VideoEmbed } from '@/components/lesson/VideoEmbed';
import { QAReveal } from '@/components/lesson/QAReveal';
import { LessonHeader } from '@/components/lesson/LessonHeader';
import { PlannedLesson } from '@/components/lesson/PlannedLesson';
import { MarkDone } from '@/components/lesson/MarkDone';
import { readProgress } from '@/lib/progress';
import { qaSchema } from '@/lib/qa-schema';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('VideoEmbed', () => {
  it('shows a button and a plain YouTube link before click, an iframe after', () => {
    const { container } = render(
      <VideoEmbed id="IHZwWFHWa-w" title="Gradient descent" credit="3Blue1Brown" start={5} />,
    );
    expect(container.querySelector('iframe')).toBeNull();
    const link = screen.getByRole('link', { name: /watch on youtube/i });
    expect(link.getAttribute('href')).toBe('https://www.youtube.com/watch?v=IHZwWFHWa-w&t=5s');
    expect(screen.getByText(/3Blue1Brown/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /play/i }));
    const iframe = container.querySelector('iframe')!;
    expect(iframe.getAttribute('src')!.startsWith('https://www.youtube-nocookie.com/embed/IHZwWFHWa-w')).toBe(true);
    expect(iframe.getAttribute('src')).toContain('autoplay=1');
    expect(iframe.getAttribute('src')).toContain('start=5');
    expect(iframe.getAttribute('title')).toBe('Gradient descent');
  });
});

const qa = qaSchema.parse({
  lesson: 'x',
  researched: '2026-12-13',
  questions: [
    {
      id: 'q1', tier: 'must', question: 'What is a learning rate?', tests: 'basics',
      answer: 'The step size.', followUps: ['Too large?'], mistakes: ['Using one for all'],
      reported: [{ company: 'Acme', year: 2024, source: 'https://example.com/a' }],
      sources: ['https://example.com/s'],
    },
    {
      id: 'q2', tier: 'senior', question: 'Why Adam?', tests: 'depth',
      answer: 'Adaptive moments.', followUps: [], mistakes: [], reported: [], sources: [],
    },
  ],
});

describe('QAReveal', () => {
  it('hides answers until the question is clicked and shows tier labels', () => {
    render(<QAReveal data={qa} />);
    expect(screen.getByText('Must know')).toBeTruthy();
    expect(screen.getByText('Senior level')).toBeTruthy();
    expect(screen.getByText(/2026-12-13|December 13, 2026|13 December 2026/)).toBeTruthy();
    expect(screen.queryByText('The step size.')).toBeNull();
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    const btn = screen.getByRole('button', { name: /what is a learning rate/i });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    // aria-controls always points at a panel in the DOM, hidden while closed
    const panel = document.getElementById(btn.getAttribute('aria-controls')!)!;
    expect(panel.hidden).toBe(true);
    expect(btn.textContent).toContain('Must know: What is a learning rate?');
    fireEvent.click(btn);
    expect(panel.hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('The step size.')).toBeTruthy();
    expect(screen.getByText('Too large?')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Acme/ }).getAttribute('href')).toBe('https://example.com/a');
    expect(screen.queryByText('Adaptive moments.')).toBeNull();
  });
});

describe('PlannedLesson', () => {
  it('lists every topic', () => {
    const topics = ['One', 'Two', 'Three'];
    render(<PlannedLesson topics={topics} number="12.3" />);
    expect(screen.getByText('Not written yet')).toBeTruthy();
    for (const t of topics) expect(screen.getByText(t)).toBeTruthy();
  });
});

describe('MarkDone', () => {
  it('toggles text and writes progress', () => {
    render(<MarkDone id="start-here" />);
    const btn = screen.getByRole('button');
    expect(btn.textContent).toBe('Mark as done');
    fireEvent.click(btn);
    expect(btn.textContent).toBe('Done');
    expect(readProgress()['start-here'].status).toBe('done');
    fireEvent.click(btn);
    expect(btn.textContent).toBe('Mark as done');
    expect(readProgress()['start-here']).toBeUndefined();
  });
});

describe('LessonHeader', () => {
  const base = { minutes: 10, difficulty: 'beginner', hot: false, lab: false };
  it('says Lesson N for numbered lessons', () => {
    render(<LessonHeader number="3.2" {...base} />);
    expect(screen.getByText('Lesson 3.2')).toBeTruthy();
  });
  it('omits the word Lesson when the number is not numeric', () => {
    render(<LessonHeader number="Start" {...base} />);
    expect(screen.queryByText(/Lesson/)).toBeNull();
    expect(screen.getByText('10 min')).toBeTruthy();
  });
});
