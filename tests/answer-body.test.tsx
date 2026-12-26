// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { AnswerBody } from '@/components/lesson/QAReveal';

afterEach(cleanup);

describe('AnswerBody', () => {
  it('keeps paragraphs, turns "- " lines into a list, and keeps their order', () => {
    const { container } = render(<AnswerBody text={'Intro line.\n- first\n- second\nAfter the list.\n\nSecond paragraph.'} />);
    const kids = [...container.children].map((el) => el.tagName);
    expect(kids).toEqual(['P', 'UL', 'P', 'P']);
    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(container.querySelector('li')?.textContent).toBe('first');
  });

  it('shows fenced code as one block, blank lines inside included', () => {
    const text = 'Code:\n\n```python\ndef a():\n    return 1\n\ndef b():\n    return 2\n```\n\nDone.';
    const { container } = render(<AnswerBody text={text} />);
    const pre = container.querySelector('pre');
    expect(pre?.textContent).toBe('def a():\n    return 1\n\ndef b():\n    return 2');
    expect(container.querySelectorAll('p')).toHaveLength(2);
  });

  it('renders **bold** and `code` inside lines and list items, and leaves lone asterisks alone', () => {
    const text = 'The **learning rate** scales each tree; set `max_depth` first.\n- **Bagging:** 2 * 3 trees';
    const { container } = render(<AnswerBody text={text} />);
    expect(container.querySelector('p strong')?.textContent).toBe('learning rate');
    expect(container.querySelector('p code')?.textContent).toBe('max_depth');
    expect(container.querySelector('li strong')?.textContent).toBe('Bagging:');
    expect(container.textContent).not.toContain('**');
    expect(container.querySelector('li')?.textContent).toBe('Bagging: 2 * 3 trees');
  });

  it('turns consecutive numbered lines into one ordered list', () => {
    const { container } = render(<AnswerBody text={'Steps:\n1. Fit\n2. **Score**\n3. Stop\nDone.'} />);
    expect([...container.children].map((el) => el.tagName)).toEqual(['P', 'OL', 'P']);
    expect(container.querySelectorAll('ol li')).toHaveLength(3);
    expect(container.querySelector('ol li strong')?.textContent).toBe('Score');
  });

  it('puts indented bullets inside the step above them, and keeps the numbering', () => {
    const text = '1. Fit\n2. Choose:\n   - **small**\n   - large\n   Then save it.\n3. Stop';
    const { container } = render(<AnswerBody text={text} />);
    expect([...container.children].map((el) => el.tagName)).toEqual(['OL']);
    const steps = [...container.querySelectorAll('ol > li')];
    expect(steps).toHaveLength(3);
    expect([...steps[1].querySelectorAll('ul > li')].map((l) => l.textContent)).toEqual(['small', 'large']);
    expect(steps[1].textContent).toBe('Choose:smalllargeThen save it.');
    expect(steps[2].textContent).toBe('Stop');
  });
});
