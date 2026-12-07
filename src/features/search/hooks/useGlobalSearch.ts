'use client';

import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/hooks/useDebounce';
import { searchService } from '@/services/search.service';

export function useGlobalSearch(query: string, isOpen: boolean) {
  const debouncedQuery = useDebounce(query, 300);
  const normalizedQuery = debouncedQuery.trim();

  const searchQuery = useQuery({
    queryKey: ['global-search', normalizedQuery],
    queryFn: async () => {
      return searchService.globalSearch(normalizedQuery);
    },
    enabled: isOpen && normalizedQuery.length >= 2,
    retry: false,
  });

  return {
    results: searchQuery.data,
    isLoading: searchQuery.isFetching && normalizedQuery.length >= 2,
    isError: searchQuery.isError,
  };
}
