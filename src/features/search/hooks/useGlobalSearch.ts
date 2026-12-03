'use client';

// ua: каст хук для виконання глобального пошуку

import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/hooks/useDebounce';
import { searchService } from '@/services/search.service';

// ua: хук глобального пошуку з debounce
export function useGlobalSearch(query: string, isOpen: boolean) {
  const debouncedQuery = useDebounce(query, 300);
  const normalizedQuery = debouncedQuery.trim();

  // ua: запит виконується лише після debounce та за наявності мінімум 2 символів
  const searchQuery = useQuery({
    queryKey: ['global-search', normalizedQuery],
    queryFn: () => searchService.globalSearch(normalizedQuery),
    enabled: isOpen && normalizedQuery.length >= 2,
  });

  return {
    results: searchQuery.data,
    isLoading: searchQuery.isFetching && normalizedQuery.length >= 2,
    isError: searchQuery.isError,
  };
}
