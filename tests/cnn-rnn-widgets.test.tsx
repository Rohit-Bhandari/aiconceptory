// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ConvExplorer } from '@/components/lesson/ConvExplorer';
import { RnnGradients } from '@/components/lesson/RnnGradients';
import { conv2d, toUnit } from '@/lib/conv';
import { IMAGES, KERNELS } from '@/lib/conv-data';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';

describe('ConvExplorer', () => {
  it('shows the output size and the selected cell value from conv2d', () => {
    render(<ConvExplorer />);
    expect(text('out-size')).toContain('= 28');
    const y = conv2d(toUnit(IMAGES['Ankle boot']), KERNELS.vertical, 1, 1);
    expect(text('cell-value')).toBe(`= ${y[14][8].toFixed(3)}`);
    fireEvent.click(screen.getByLabelText('none'));
    fireEvent.click(screen.getByLabelText('2'));
    expect(text('out-size')).toContain('= 13');
  });

  it('arrow keys move the selected cell, and pooling adds a third map', () => {
    render(<ConvExplorer />);
    const map = screen.getByLabelText(/use the arrow keys/);
    fireEvent.keyDown(map, { key: 'ArrowRight' });
    fireEvent.keyDown(map, { key: 'ArrowDown' });
    const y = conv2d(toUnit(IMAGES['Ankle boot']), KERNELS.vertical, 1, 1);
    expect(text('cell-value')).toBe(`= ${y[15][9].toFixed(3)}`);
    expect(screen.queryByRole('img', { name: /Pooled map/ })).toBeNull();
    fireEvent.click(screen.getByLabelText(/max pooling/));
    expect(screen.getByRole('img', { name: 'Pooled map, 14 by 14' })).toBeTruthy();
  });

  it('receptive field table for ResNet-18 ends at 435', () => {
    render(<ConvExplorer />);
    fireEvent.change(screen.getByLabelText('Receptive field of'), { target: { value: 'resnet18' } });
    expect(screen.getByRole('status').textContent).toMatch(/435 × 435 patch/);
    expect(screen.getByTestId('rf-table').querySelectorAll('tbody tr')).toHaveLength(18);
  });
});

describe('RnnGradients', () => {
  it('RNN vanishes at 0.5 and explodes at 2; a large forget bias keeps the LSTM gradient', async () => {
    await act(async () => {
      render(<RnnGradients />);
    });
    expect(screen.getByRole('status').textContent).toMatch(/shrinks by a roughly constant factor/);
    const slider = (name: RegExp) => screen.getByRole('slider', { name });
    fireEvent.change(slider(/RNN recurrent/), { target: { value: '0.5' } });
    expect(text('rnn-ratio')).toMatch(/× 10⁻³/);
    fireEvent.change(slider(/RNN recurrent/), { target: { value: '2' } });
    expect(screen.getByRole('status').textContent).toMatch(/grows as it goes back in time/);
    fireEvent.change(slider(/LSTM forget/), { target: { value: '5' } });
    expect(Number(text('forget'))).toBeGreaterThan(0.95);
    expect(screen.getByRole('status').textContent).toMatch(/forget gate near 1/);
  });
});

describe('ConvExplorer selection', () => {
  it('keeps the selected position on the same part of the image when the stride changes', () => {
    render(<ConvExplorer />);
    fireEvent.click(screen.getByLabelText('2'));
    const y = conv2d(toUnit(IMAGES['Ankle boot']), KERNELS.vertical, 2, 1);
    expect(text('cell-value')).toBe(`= ${y[7][4].toFixed(3)}`);
  });
});
