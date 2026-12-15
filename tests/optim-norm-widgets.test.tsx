// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ScheduleExplorer } from '@/components/lesson/ScheduleExplorer';
import { DepthExplorer } from '@/components/lesson/DepthExplorer';
import { NormAxes } from '@/components/lesson/NormAxes';
import { train } from '@/lib/optim-schedules';
import { trainDeep } from '@/lib/deep-net';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';
const select = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('ScheduleExplorer', { timeout: 60000 }, () => {
  it('starts on a noisy plateau that a decaying schedule fixes', () => {
    render(<ScheduleExplorer />);
    const constant = train({ optimiser: 'adam', lr: 0.1, weightDecay: 0, schedule: 'constant' });
    expect(text('final-loss')).toBe(constant.finalLoss.toFixed(3));
    expect(status()).toMatch(/Noisy plateau/);
    fireEvent.click(screen.getByRole('button', { name: 'Pin this run' }));
    expect(text('pinned')).toMatch(/Adam, lr 0.1, constant/);
    fireEvent.click(screen.getByLabelText('Warm-up + cosine'));
    const warm = train({ optimiser: 'adam', lr: 0.1, weightDecay: 0, schedule: 'warmcos' });
    expect(text('final-loss')).toBe(warm.finalLoss.toFixed(3));
    expect(warm.finalLoss).toBeLessThan(constant.finalLoss - 0.1);
    expect(status()).toMatch(/Trains well/);
  });

  it('flags a learning rate that is too low or too high', () => {
    render(<ScheduleExplorer />);
    select('Peak learning rate', '0.001');
    expect(status()).toMatch(/Too low/);
    fireEvent.click(screen.getByLabelText('SGD + momentum (0.9)'));
    select('Peak learning rate', '1');
    fireEvent.click(screen.getByLabelText('Step decay'));
    expect(status()).toMatch(/Too high/);
  });

  it('L2 decay inside Adam over-regularises, AdamW does not', () => {
    render(<ScheduleExplorer />);
    select('Peak learning rate', '0.03');
    select('Weight decay', '0.1');
    fireEvent.click(screen.getByLabelText('Cosine'));
    expect(status()).toMatch(/Over-regularised/);
    fireEvent.click(screen.getByLabelText('AdamW'));
    expect(Number(text('final-loss'))).toBeLessThan(0.3);
  });
});

describe('DepthExplorer', () => {
  it('a plain 64-block network never learns; residual + LayerNorm does', async () => {
    render(<DepthExplorer />);
    const plain = trainDeep(64, 'plain');
    expect(text('grad-first')).toBe(plain.gradNorms[0].toExponential(1));
    await waitFor(() => expect(status()).toMatch(/signal dies out/), { timeout: 30000 });
    fireEvent.click(screen.getByLabelText('Residual + LayerNorm'));
    await waitFor(() => expect(status()).toMatch(/^Trains/), { timeout: 30000 });
    expect(Number(text('final-loss'))).toBeLessThan(0.25);
  }, 60000);

  it('residual connections alone explode', async () => {
    render(<DepthExplorer />);
    fireEvent.click(screen.getByLabelText('16'));
    fireEvent.click(screen.getByLabelText('Residual only'));
    await waitFor(() => expect(status()).toMatch(/Exploded/), { timeout: 30000 });
    expect(text('start-loss')).toBe('443');
  }, 60000);
});

describe('NormAxes', () => {
  it('BatchNorm output for example 1 depends on the batch; LayerNorm and RMSNorm do not', () => {
    render(<NormAxes />);
    const row1 = () => [...screen.getByTestId('output').querySelectorAll('tbody tr')[0].querySelectorAll('td')].map((c) => c.textContent).join(' ');
    const bnA = row1();
    fireEvent.click(screen.getByLabelText('Batch B (big spenders)'));
    expect(row1()).not.toBe(bnA);
    expect(status()).toMatch(/depend on who else is in the batch/);
    fireEvent.click(screen.getByLabelText('LayerNorm'));
    const lnB = row1();
    fireEvent.click(screen.getByLabelText('Batch A (mixed)'));
    expect(row1()).toBe(lnB);
    expect(status()).toMatch(/whichever batch/);
    fireEvent.click(screen.getByLabelText('RMSNorm'));
    expect(status()).toMatch(/not centred/);
  });
});
