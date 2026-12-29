import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';
import { START_HERE_URL } from './course-index';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      title: appName,
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    links: [
      { text: 'Learn', url: START_HERE_URL },
      { text: 'Course map', url: '/map' },
      { text: 'Practice', url: '/practice' },
      { text: 'About', url: '/about' },
    ],
  };
}
