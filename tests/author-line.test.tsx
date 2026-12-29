import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthorLine } from '@/components/home/AuthorLine';
import { SiteFooter } from '@/components/home/SiteFooter';
import { author } from '@/lib/shared';

afterEach(cleanup);
describe('AuthorLine', () => {
  it('names the author and links to every place, each with a name for screen readers', () => {
    render(<AuthorLine />);
    expect(screen.getByRole('link', { name: author.name }).getAttribute('href')).toBe(author.portfolio);
    expect(screen.getByRole('link', { name: /on LinkedIn/ }).getAttribute('href')).toBe('https://www.linkedin.com/in/bhandari-rohit/');
    expect(screen.getByRole('link', { name: /on GitHub/ }).getAttribute('href')).toBe(author.github);
    expect(screen.getByRole('link', { name: /portfolio/ }).getAttribute('href')).toBe(author.portfolio);
  });
  it('is part of the site footer, with or without the licences', () => {
    const { container, rerender } = render(<SiteFooter />);
    expect(container.querySelectorAll('.author-line')).toHaveLength(1);
    expect(container.textContent).toContain('MIT licence');
    rerender(<SiteFooter licences={false} />);
    expect(container.textContent).not.toContain('MIT licence');
  });
});
