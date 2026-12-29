import { searchData } from '@/lib/qa-data';

// Built once: titles, headings and interview questions. The lesson text follows in ./text.
export const dynamic = 'force-static';
export const GET = async () => Response.json((await searchData()).index);
