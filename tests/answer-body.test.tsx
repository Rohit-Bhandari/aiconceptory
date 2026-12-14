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
});
