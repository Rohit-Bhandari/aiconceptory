import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FeedbackBias } from '@/components/lesson/FeedbackBias';
import { TraceDetective } from '@/components/lesson/TraceDetective';
import { dashboard } from '@/lib/feedback-bias';
import { TRACES, firstLost } from '@/lib/trace-detective';

afterEach(cleanup);

describe('FeedbackBias', () => {
  it('counts clicks as in the calculation of the interview answer', () => {
    const d = dashboard({ wrong: 10, up: 1, down: 5 });
    expect([d.ups, d.downs]).toEqual([90, 50]);
    expect(d.badShare).toBeCloseTo((100 * 50) / 140, 10);
    expect(dashboard({ wrong: 10, up: 0, down: 0 }).badShare).toBeNull();
  });

  it('looks better although the answers are worse', () => {
    render(<FeedbackBias />);
    const status = screen.getByTestId('feedback-bias');
    expect(status.textContent).toContain('Dashboard: 36% bad');
    fireEvent.click(screen.getByText('We ask for a thumbs up'));
    expect(status.textContent).toContain('Dashboard: 5% bad');
    expect(status.textContent).toContain('Truth: 10% bad');
    fireEvent.click(screen.getByText('Worse, and people gave up'));
    expect(status.textContent).toContain('Dashboard: 20% bad');
    expect(status.textContent).toContain('Truth: 20% bad');
    fireEvent.change(screen.getByLabelText(/click thumbs up/), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/click thumbs down/), { target: { value: '0' } });
    expect(status.textContent).toContain('no clicks');
  });
});

describe('TraceDetective', () => {
  it('has four different guilty stations', () => {
    expect(TRACES.map(firstLost)).toEqual(['sorted', 'read', 'answer', 'prompt']);
  });

  it('opens stations step by step and explains the repair only when solved', () => {
    render(<TraceDetective />);
    const status = screen.getByTestId('trace-detective');
    const lost = () => within(screen.getByRole('group', { name: 'Lost at' }));
    expect(screen.queryByText(/5\. Final prompt/)).toBeNull();
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByText('Open the next station'));
    expect(screen.getByText(/5\. Final prompt/)).toBeTruthy();
    fireEvent.click(lost().getByText('Model'));
    expect(status.textContent).toContain('Not here.');
    expect(status.textContent).not.toContain('place 6');
    fireEvent.click(lost().getByText('Best 5 after sorting'));
    expect(status.textContent).toContain('place 6');
    fireEvent.click(screen.getByText('Error E07'));
    expect(screen.queryByText(/2\. Pieces/)).toBeNull();
    fireEvent.click(lost().getByText('Stored text'));
    expect(status.textContent).toContain('2 of 4 cases solved.');
  });
});
