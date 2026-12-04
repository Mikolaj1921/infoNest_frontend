// ua: сервіс для глобального пошуку
// global search service

import api from '@/lib/axios';
import type {
  GlobalSearchParams,
  GlobalSearchResponse,
  GlobalSearchResults,
} from '@/types/search';

class SearchService {
  // ua: глобальний пошук по доступних сутностях системи
  async globalSearch(
    query: string,
    options: GlobalSearchParams = {},
  ): Promise<GlobalSearchResults> {
    const normalizedQuery = query.trim();

    // ua: не виконуємо запит, якщо пошуковий текст коротший за мінімально допустимий
    if (normalizedQuery.length < 2) {
      return {
        workspaces: [],
        documents: [],
        contentMatches: [],
        categories: [],
        taskCategories: [],
        tasks: [],
        files: [],
        totalResults: 0,
      };
    }

    const response = await api.get<GlobalSearchResponse>('/search', {
      params: {
        query: normalizedQuery,
        ...(options.types?.length ? { types: options.types.join(',') } : {}),
        ...(options.workspaceId ? { workspaceId: options.workspaceId } : {}),
        ...(options.limit !== undefined ? { limit: options.limit } : {}),
      },
    });

    return response.data.data;
  }
}

// ua: екз сервісу глобального пошуку
export const searchService = new SearchService();
