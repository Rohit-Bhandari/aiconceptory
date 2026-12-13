import fs from 'node:fs';
import path from 'node:path';
import { qaSchema } from '@/lib/qa-schema';
import { QAReveal } from './QAReveal';

export function InterviewQA({ lesson }: { lesson: string }) {
  const file = path.join(process.cwd(), 'content', 'qa', `${lesson}.json`);
  if (!fs.existsSync(file)) return null;
  const data = qaSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
  return <QAReveal data={data} />;
}
