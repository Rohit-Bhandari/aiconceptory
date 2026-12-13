import { z } from 'zod';
import { pageSchema } from 'fumadocs-core/source/schema';

export const lessonFrontmatter = pageSchema.extend({
  id: z.string(),
  number: z.string(),
  status: z.enum(['planned', 'published']).default('planned'),
  hot: z.boolean().default(false),
  lab: z.boolean().default(false),
  minutes: z.number(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  topics: z.array(z.string()).default([]),
  qaResearched: z.string().optional(),
});

export type LessonFrontmatter = z.infer<typeof lessonFrontmatter>;
