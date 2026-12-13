import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { curriculum, type Lesson } from './curriculum';

const DEFAULT_OUT = 'content/learn';

function writeJson(file: string, data: unknown) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

// JSON strings and arrays are valid YAML, so JSON.stringify keeps quoting safe.
function frontmatter(l: Lesson): string {
  const lines = [
    `title: ${JSON.stringify(l.title)}`,
    `description: ${JSON.stringify(l.description)}`,
    `id: ${JSON.stringify(l.id)}`,
    `number: ${JSON.stringify(l.number)}`,
    `status: planned`,
    `hot: ${Boolean(l.hot)}`,
    `lab: ${Boolean(l.lab)}`,
    `minutes: ${l.minutes}`,
    `difficulty: ${l.difficulty}`,
    `topics: ${JSON.stringify(l.topics)}`,
  ];
  return `---\n${lines.join('\n')}\n---\n`;
}

/** Writes meta.json files (always) and lesson stubs (only when missing). */
export function seed(outDir: string = DEFAULT_OUT): void {
  // Without `pages`, Fumadocs lists the tabs alphabetically; `title` names the search breadcrumb root.
  writeJson(path.join(outDir, 'meta.json'), { title: 'Learn', pages: curriculum.map((t) => t.slug) });
  for (const tab of curriculum) {
    const tabDir = path.join(outDir, tab.slug);
    const modulePages = tab.modules.map((m) => m.slug);
    writeJson(path.join(tabDir, 'meta.json'), {
      title: tab.title,
      description: tab.description,
      root: true,
      // start-here is a hand-written page, not part of the curriculum
      pages: tab.slug === 'foundations' ? ['start-here', ...modulePages] : modulePages,
    });
    for (const mod of tab.modules) {
      const modDir = path.join(tabDir, mod.slug);
      const pages: string[] = [];
      let group: string | undefined;
      for (const l of mod.lessons) {
        if (l.group && l.group !== group) pages.push(`---${l.group}---`);
        group = l.group;
        pages.push(l.slug);
      }
      writeJson(path.join(modDir, 'meta.json'), { title: `${mod.number}. ${mod.title}`, pages });
      for (const l of mod.lessons) {
        const file = path.join(modDir, `${l.slug}.mdx`);
        if (!existsSync(file)) writeFileSync(file, frontmatter(l));
      }
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seed(process.argv[2]);
  console.log('Seeded lesson pages into', process.argv[2] ?? DEFAULT_OUT);
}
