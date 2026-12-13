import { z } from 'zod';

export const qaTier = z.enum(['must', 'often', 'senior']);

export const qaSchema = z.object({
  lesson: z.string(),
  researched: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD').optional(),
  questions: z.array(
    z.object({
      id: z.string(),
      tier: qaTier,
      question: z.string(),
      tests: z.string(),
      answer: z.string(),
      followUps: z.array(z.string()).default([]),
      mistakes: z.array(z.string()).default([]),
      reported: z
        .array(z.object({ company: z.string(), year: z.number().int(), source: z.url() }))
        .default([]),
      sources: z.array(z.url()).default([]),
    }),
  ),
});

export type QAData = z.infer<typeof qaSchema>;
export type QAQuestion = QAData['questions'][number];
