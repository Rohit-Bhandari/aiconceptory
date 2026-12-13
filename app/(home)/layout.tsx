import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import { START_HERE_URL } from '@/lib/course-index';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <HomeLayout
      {...baseOptions()}
      links={[
        { text: 'Learn', url: START_HERE_URL },
        { text: 'Course map', url: '/map' },
        { text: 'About', url: '/about' },
      ]}
    >
      {children}
    </HomeLayout>
  );
}
