// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LoraCalculator } from '@/components/lesson/LoraCalculator';
import { SoftLabels, softmax } from '@/components/lesson/SoftLabels';
import { PROJECTS, ToolChooser } from '@/components/lesson/ToolChooser';
import { loraWeights, MODELS, modelWeights, trainingBytes, type Place } from '@/lib/lora';
import { advise, type Project } from '@/lib/tool-choice';
import soft from '@/lib/data/soft-labels.json';
import loraRef from './fixtures/lora-ref.json';
import softRef from './fixtures/soft-labels-ref.json';

afterEach(cleanup);

describe('LoRA counts match PEFT and transformers', () => {
  it('for three models, three places and three ranks', () => {
    for (const r of loraRef) {
      const m = MODELS.find((x) => x.name === r.model)!;
      expect(loraWeights(m, r.modules as Place, r.rank), JSON.stringify(r)).toBe(r.lora);
      expect(modelWeights(m).total).toBe(r.total);
    }
  });
  it('gives the 4-bit size measured in the notebook, and the published need for a full 65B model', () => {
    const frozen = trainingBytes(MODELS[0], 'QLoRA', 'attention: q, v', 0);
    expect(frozen / 1e6).toBeGreaterThan(105);
    expect(frozen / 1e6).toBeLessThan(115); // the notebook measures 110 MB
    expect(trainingBytes(MODELS[2], 'full', 'attention: q, v', 8) / modelWeights(MODELS[2]).total).toBe(12); // 780 GB / 65 billion
  });
  it('the calculator reacts to rank and model', () => {
    render(<LoraCalculator />);
    const text = () => screen.getByTestId('lora-calculator').textContent!;
    expect(text()).toContain('LoRA trains 3.4 million weights');
    fireEvent.click(screen.getByRole('button', { name: '64' }));
    expect(text()).toContain('LoRA trains 27.3 million weights');
    fireEvent.click(screen.getByRole('button', { name: 'Llama 3.3 70B' }));
    expect(document.querySelector('[data-method=full]')!.textContent).toContain('needs several cards');
    expect(document.querySelector('[data-method=QLoRA]')!.textContent).toContain('48 GB card');
  });
});

describe('advice', () => {
  const all: Project[] = Array.from({ length: 32 }, (_, i) => ({ facts: !!(i & 1), small: !!(i & 2), promptFails: !!(i & 4), examples: !!(i & 8), volume: !!(i & 16) }));
  it('follows its own rules for all 32 projects', () => {
    for (const p of all) {
      const { title, steps } = advise(p);
      const tools = steps.map((s) => s.tool);
      expect(tools[0]).toBe('Prompt');
      expect(tools.includes('Search')).toBe(p.facts && !p.small);
      expect(tools.includes('Fine-tune')).toBe(p.examples && (p.promptFails || p.volume));
      if (!p.examples) expect(tools.includes('Collect')).toBe(p.promptFails || p.volume);
      expect(new Set(tools).size).toBe(tools.length);
      expect(title.length).toBeGreaterThan(5);
    }
  });
  it('shows it for the example projects', () => {
    render(<ToolChooser />);
    const text = () => screen.getByTestId('tool-chooser').textContent!;
    expect(text()).toContain('Prompt + Search');
    fireEvent.click(screen.getByRole('button', { name: PROJECTS[1].name }));
    expect(text()).toContain('A good prompt is enough for now');
    fireEvent.click(screen.getByRole('button', { name: PROJECTS[3].name }));
    expect(text()).toContain('Prompt + Search + Fine-tune');
  });
});

describe('soft labels', () => {
  it('match PyTorch', () => {
    soft.digits.forEach((d, i) => [1, 3, 6, 10].forEach((t, k) => softmax(d.logits, t).forEach((v, j) => expect(v).toBeCloseTo(softRef[i][k][j], 6))));
  });
  it('show more of the 3 at a higher temperature', () => {
    render(<SoftLabels />);
    const text = () => screen.getByTestId('soft-labels').textContent!;
    expect(text()).toContain(`recognises ${soft.hidden['1'][0]}% of them`);
    fireEvent.click(screen.getByRole('button', { name: '6' }));
    expect(text()).toContain(`recognises ${soft.hidden['6'][0]}% of them`);
    expect(soft.hidden['6'][0]).toBeGreaterThan(soft.hidden['1'][0] + 20);
  });
});
