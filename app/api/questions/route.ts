import { practiceIndex } from '@/lib/qa-data';

export const dynamic = 'force-static';
export const GET = () => Response.json(practiceIndex());
