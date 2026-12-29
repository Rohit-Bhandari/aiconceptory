import { qaLessons, readQA } from '@/lib/qa-data';

// The full questions with answers, one file per lesson, loaded when somebody opens an answer.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => qaLessons().map((lesson) => ({ lesson }));
export const GET = async (_req: Request, { params }: { params: Promise<{ lesson: string }> }) => Response.json(readQA((await params).lesson));
