export interface Project {
  /** The answers need facts that the model cannot know: private, or newer than its training. */
  facts: boolean;
  /** All of these facts fit on a few pages and rarely change. */
  small: boolean;
  /** A good prompt with examples still misses the format, the tone or the way of working. */
  promptFails: boolean;
  /** A few hundred good examples of the wanted answers exist. */
  examples: boolean;
  /** So many requests that the price or the waiting time matters. */
  volume: boolean;
}

export interface Advice {
  title: string;
  steps: { tool: 'Prompt' | 'Search' | 'Fine-tune' | 'Collect'; why: string }[];
}

export function advise(p: Project): Advice {
  const steps: Advice['steps'] = [{ tool: 'Prompt', why: 'Always first: clear rules, two or three worked examples, and a small test set to measure every later step.' }];
  if (p.facts && p.small) steps[0].why += ' Put the few pages of facts straight into the prompt.';
  if (p.facts && !p.small) steps.push({ tool: 'Search', why: 'The facts are too many or change too often for the prompt. Look them up for each question, and you can also show the source.' });
  if (p.promptFails && p.examples) steps.push({ tool: 'Fine-tune', why: `Train the behaviour that the prompt could not reach.${p.facts ? ' Train it to use given facts, not to memorise them.' : ''}` });
  if (p.promptFails && !p.examples) steps.push({ tool: 'Collect', why: 'Fine-tuning would help, but you have nothing to train on yet. Save good answers and corrections until you have a few hundred.' });
  if (p.volume && !p.promptFails) {
    if (p.examples) steps.push({ tool: 'Fine-tune', why: 'The quality is fine, the bill is not. Train a smaller model on the good answers, so that it needs neither the long prompt nor the large model.' });
    else steps.push({ tool: 'Collect', why: 'Save the good answers of the large model. Later they can teach a smaller and cheaper one. Until then, use prompt caching.' });
  }
  const names = [...new Set(steps.map((s) => s.tool))].filter((t) => t !== 'Collect');
  return { title: names.length === 1 ? 'A good prompt is enough for now' : names.join(' + '), steps };
}
