import { searchData } from '@/lib/qa-data';

export const dynamic = 'force-static';
export const GET = async () => Response.json((await searchData()).text);
