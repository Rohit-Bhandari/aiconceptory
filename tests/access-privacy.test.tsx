// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ErasureTrace } from '@/components/lesson/ErasureTrace';
import { WhoSeesWhat } from '@/components/lesson/WhoSeesWhat';
import raw from '@/lib/data/who-sees-what.json';
import { PLACES, trace } from '@/lib/erasure-trace';
import { groupsOf, run, type Way } from '@/lib/who-sees-what';
import ref from './fixtures/who-sees-what-ref.json';

afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('who sees what', () => {
  it('agrees with Python for each person and way', () => {
    expect(Object.keys(ref)).toHaveLength(4);
    for (const [person, r] of Object.entries(ref)) {
      const groups = groupsOf(person, raw.memberOf);
      for (const way of ['none', 'after', 'before'] as Way[]) {
        const rows = run(raw.docs, groups, way);
        expect(rows.filter((x) => x.state === 'sent').map((x) => x.doc.id), `${person} ${way}`).toEqual(r[way]);
        expect(rows.filter((x) => x.allowed)).toHaveLength(r.allowed);
        if (way !== 'none') expect(rows.some((x) => x.state === 'sent' && !x.allowed)).toBe(false);
      }
    }
  });
  it('survives groups that contain each other', () => {
    expect([...groupsOf('a', { a: ['x'], x: ['y'], y: ['x'] })]).toEqual(['x', 'y']);
    expect(groupsOf('nobody', {}).size).toBe(0);
  });
  it('shows what the lesson says', () => {
    render(<WhoSeesWhat />);
    const text = () => screen.getByTestId('who-sees-what').textContent!;
    expect(text()).toContain('Leak: 3 of the 3');
    click('Check afterwards');
    expect(text()).toContain('Nothing is left');
    click('Check before');
    expect(text()).toBe('3 permitted texts reach the model.');
    click('Carla');
    click('No check');
    expect(text()).not.toContain('Leak');
  });
});

describe('erasure trace', () => {
  it('knows what is left and what comes back', () => {
    expect(trace(new Set()).left).toHaveLength(PLACES.length - 1);
    expect(trace(new Set(['pieces'])).returns).toHaveLength(2);
    expect(trace(new Set(['pieces', 'document'])).returns).toHaveLength(1);
    expect(trace(new Set(['pieces', 'list'])).returns).toHaveLength(0);
  });
  it('leads from the usual way to a complete deletion', () => {
    render(<ErasureTrace />);
    const text = () => screen.getByTestId('erasure-trace').textContent!;
    expect(text()).toBe('She is still in 8 places.');
    click('What most teams do');
    expect(text()).toBe('She is still in 6 places.');
    click('Everything');
    expect(text()).toContain('stays gone');
    fireEvent.click(screen.getByLabelText(/list of deleted ones/));
    expect(text()).toContain('can come back');
    click('Start again');
    expect(text()).toContain('8 places');
  });
});
