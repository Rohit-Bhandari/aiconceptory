// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { BoostingExplorer } from '@/components/lesson/BoostingExplorer';
import { ShapExplorer } from '@/components/lesson/ShapExplorer';
import { ModelChooser } from '@/components/lesson/ModelChooser';
import { recommend } from '@/lib/model-chooser';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getAllByRole('status')[0].textContent ?? '';

describe('BoostingExplorer', () => {
  it('starts from the average and explains the residuals', () => {
    render(<BoostingExplorer />);
    expect(text('rounds')).toBe('0');
    expect(text('train-mse')).toBe('4.469');
    expect(status()).toMatch(/predicts the average, 2\.18/);
  });

  it('adds trees and lowers the training error', () => {
    render(<BoostingExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Add 10 trees' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add 10 trees' }));
    expect(text('rounds')).toBe('20');
    expect(text('train-mse')).toBe('0.722');
    expect(text('test-mse')).toBe('0.986');
    expect(text('best')).toBe('0.814 after 44 trees');
  });

  it('overfits quickly with learning rate 1 and depth 3', () => {
    render(<BoostingExplorer />);
    fireEvent.change(screen.getByLabelText('Learning rate'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Tree depth'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/^Trees/), { target: { value: '100' } });
    expect(text('train-mse')).toBe('0.000');
    expect(text('best')).toMatch(/after 2 trees$/);
    expect(status()).toMatch(/fitting noise/);
  });
});

describe('ShapExplorer', () => {
  it('shows exact SHAP values that add up to the prediction', () => {
    render(<ShapExplorer />);
    expect(text('prediction')).toBe('70%');
    expect(text('shap-logins')).toBe('+32.5');
    expect(text('shap-tenure')).toBe('+7.5');
    expect(text('shap-tickets')).toBe('+9');
    expect(status()).toMatch(/21% \(average\) \+32\.5 logins \+7\.5 tenure \+9 tickets = 70%/);
    expect(status()).toMatch(/splits its credit/);
  });

  it('updates when the customer changes and shows the working', () => {
    render(<ShapExplorer />);
    fireEvent.change(screen.getByLabelText(/Tenure/), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(/Support tickets/), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/Logins/), { target: { value: '3' } });
    expect(text('prediction')).toBe('38%');
    expect(text('shap-tenure')).toBe('−5');
    fireEvent.change(screen.getByLabelText('Show the working for'), { target: { value: '2' } });
    expect(text('working-total')).toMatch(/−3 = the SHAP value for tickets/);
  });
});

describe('ModelChooser', () => {
  it('suggests gradient boosting for a medium-sized table', () => {
    render(<ModelChooser />);
    const ladder = within(screen.getByTestId('ladder')).getAllByRole('listitem');
    expect(ladder[0].textContent).toMatch(/baseline/);
    expect(ladder[2].textContent).toMatch(/Gradient boosting/);
  });

  it('prefers simple models when explanations are required', () => {
    render(<ModelChooser />);
    fireEvent.click(screen.getByLabelText('Yes, by law or policy'));
    expect(text('ladder')).toMatch(/Logistic or linear regression/);
    expect(text('notes')).toMatch(/regulated decisions/);
  });

  it('covers every combination without empty advice', () => {
    for (const kind of ['table', 'text', 'media', 'series'] as const)
      for (const size of ['none', 'small', 'medium', 'large'] as const)
        for (const explain of ['required', 'nice'] as const)
          for (const latency of ['tight', 'normal', 'batch'] as const) {
            const a = recommend({ kind, size, explain, latency });
            expect(a.ladder.length).toBeGreaterThanOrEqual(2);
          }
    expect(recommend({ kind: 'series', size: 'medium', explain: 'nice', latency: 'batch' }).notes.join(' ')).toMatch(/cannot extrapolate/);
  });
});
