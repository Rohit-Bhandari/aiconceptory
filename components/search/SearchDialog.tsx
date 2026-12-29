'use client';

import { useCallback, useState } from 'react';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { experimental_useSearch as useSearch } from 'fumadocs-core/search/client';
import { fetchOnce } from '@/lib/fetch-once';
import { searchSite, type SearchIndex, type SearchText } from '@/lib/site-search';

/** The router changes the address without a hashchange event; a question on the open page waits for one. */
const announceHash = () => void setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange')), 300);

/** Results from titles, headings and questions come first; the lesson text joins in when it has arrived. */
export default function SiteSearchDialog(props: SharedProps) {
  const [text, setText] = useState<SearchText | null>(null);
  const [round, setRound] = useState(0);
  const run = useCallback(
    async (query: string) => {
      const index = await fetchOnce<SearchIndex>('/api/search');
      if (!text) fetchOnce<SearchText>('/api/search/text').then(setText, () => {});
      return searchSite(index, text, query);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new round is a new attempt
    [text, round],
  );
  const { search, onSearchChange, isLoading, data, error } = useSearch(run);
  const failed = Boolean(error) && !isLoading && data?.query !== search;

  return (
    <SearchDialog search={search} onSearchChange={onSearchChange} isLoading={isLoading} data={data} onSelect={announceHash} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        {failed ? (
          <p role="alert" className="m-0 border-t border-fd-border p-4 text-sm">
            The search couldn’t be loaded. Is your connection working?{' '}
            <button type="button" onClick={() => setRound((r) => r + 1)} className="underline underline-offset-2">Try again</button>
          </p>
        ) : search && !data ? (
          <p role="status" className="m-0 border-t border-fd-border p-4 text-sm text-fd-muted-foreground">Loading the search…</p>
        ) : (
          <SearchDialogList />
        )}
      </SearchDialogContent>
    </SearchDialog>
  );
}
