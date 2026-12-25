// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { GraphWalk } from '@/components/lesson/GraphWalk';
import { QueryLab } from '@/components/lesson/QueryLab';
import graph from '@/lib/data/graph-walk.json';
import raw from '@/lib/data/query-lab.json';
import { walk } from '@/lib/graph-walk';
import { combine, firstRight, type QueryCase, type Way } from '@/lib/query-lab';
import graphRef from './fixtures/graph-walk-ref.json';
import queryRef from './fixtures/query-lab-ref.json';

afterEach(cleanup);

describe('query lab', () => {
  const cases = raw as QueryCase[];
  it('agrees with an independent Python version for all 60 combinations', () => {
    expect(queryRef).toHaveLength(60);
    for (const r of queryRef) {
      const order = combine(cases[r.case], r.ways as Way[]);
      expect(order.slice(0, 3), JSON.stringify(r)).toEqual(r.top);
      expect(firstRight(order, cases[r.case].right)).toBe(r.place);
    }
  });
  it('shows what the lesson describes', () => {
    render(<QueryLab />);
    const text = () => screen.getByTestId('query-lab').textContent!;
    expect(text()).toContain('at place 20');
    const box = (n: RegExp) => screen.getByRole('checkbox', { name: n });
    fireEvent.click(box(/A better question/));
    fireEvent.click(box(/The question itself/));
    expect(text()).toContain('at place 1.');
    fireEvent.click(box(/A better question/));
    expect(text()).toContain('Choose at least one');
    fireEvent.click(box(/An invented answer/));
    expect(text()).toContain('not found');
    fireEvent.click(screen.getByRole('button', { name: 'beans' }));
    fireEvent.click(box(/An invented answer/));
    fireEvent.click(box(/The question itself/));
    expect(text()).toContain('at place 1.');
  });
});

describe('graph walk', () => {
  it('agrees with networkx, with and without the missing fact', () => {
    expect(graphRef).toHaveLength(10);
    for (const r of graphRef) {
      const links = graph.links.filter((l) => !(r.missing && l.a === 'Oru Motors' && l.b === 'Veldt'));
      const w = walk(links, r.start, 3);
      expect([...w.reached[3]].sort(), r.start).toEqual(r.bikes);
      expect(w.notes).toEqual(r.notes);
    }
  });
  it('loses two bikes if one fact is missing', () => {
    render(<GraphWalk />);
    const text = () => screen.getByTestId('graph-walk').textContent!;
    for (const bike of ['Falcon', 'Swift', 'Heron', 'Osprey']) expect(text()).toContain(bike);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(text()).toContain('Two bikes are missing');
    expect(text()).not.toContain('Heron');
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    expect(text()).toContain('After 1 step: Meyer Drives.');
  });
});
