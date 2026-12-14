import { curriculum, type Tab } from '@/scripts/curriculum';
import { docsRoute } from './shared';

export const START_HERE_URL = `${docsRoute}/foundations/start-here`;

export function lessonUrl(tab: Tab, moduleSlug: string, lessonSlug: string): string {
  return `${docsRoute}/${tab.slug}/${moduleSlug}/${lessonSlug}`;
}

/** Where a tab begins: Foundations opens on its start-here page, the rest on their first lesson. */
export function firstPageUrl(tab: Tab): string {
  if (tab.slug === 'foundations') return START_HERE_URL;
  const mod = tab.modules[0];
  return lessonUrl(tab, mod.slug, mod.lessons[0].slug);
}

export function lessonIds(tab: Tab): string[] {
  return tab.modules.flatMap((m) => m.lessons.map((l) => l.id));
}

export const allLessonIds: string[] = curriculum.flatMap(lessonIds);

/** Page URL to a short label, for the continue card. */
export function pageTitles(): Record<string, string> {
  const titles: Record<string, string> = { [START_HERE_URL]: 'How AIConceptory works' };
  for (const tab of curriculum) {
    for (const mod of tab.modules) {
      for (const lesson of mod.lessons) {
        titles[lessonUrl(tab, mod.slug, lesson.slug)] = `${lesson.number} ${lesson.title}`;
      }
    }
  }
  return titles;
}
