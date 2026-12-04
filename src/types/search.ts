// types for global search service

// ua: доступні типи сутностей для глобального пошуку
export type SearchType =
  | 'workspaces'
  | 'documents'
  | 'categories'
  | 'taskCategories'
  | 'tasks'
  | 'files';

// ua: тип результату пошуку робочого простору
export interface SearchWorkspace {
  id: string;
  name: string;
  visibility: string;
  createdAt: string;
  updatedAt: string;
}

// ua: тип результату пошуку документа
export interface SearchDocument {
  id: string;
  title: string;
  categoryId: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    workspaceId: string;
  };
}

// ua: тип збігу в текстовому вмісті документа
export interface SearchContentMatch {
  document: SearchDocument;
  snippet: string;
  matchCount: number;
}

// ua: тип результату пошуку категорії документа
export interface SearchCategory {
  id: string;
  name: string;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
}

// ua: тип результату пошуку Kanban-категорії
export interface SearchTaskCategory {
  id: string;
  name: string;
  workspaceId: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

// ua: тип результату пошуку завдання
export interface SearchTask {
  id: string;
  title: string;
  description: string | null;
  columnId: string;
  ownerId: string;
  priority: string;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
  column: {
    id: string;
    name: string;
    workspaceId: string;
  };
}

// ua: тип результату пошуку файлу
export interface SearchFile {
  id: string;
  documentId: string;
  ownerId: string;
  fileName: string;
  size: number;
  createdAt: string;
  document: {
    id: string;
    title: string;
    category: {
      id: string;
      name: string;
      workspaceId: string;
    };
  };
}

// ua: структура результатів глобального пошуку
export interface GlobalSearchResults {
  workspaces: SearchWorkspace[];
  documents: SearchDocument[];
  contentMatches: SearchContentMatch[];
  categories: SearchCategory[];
  taskCategories: SearchTaskCategory[];
  tasks: SearchTask[];
  files: SearchFile[];
  totalResults: number;
}

// ua: типізована відповідь глобального пошуку
export interface GlobalSearchResponse {
  success: boolean;
  data: GlobalSearchResults;
}

// ua: параметри глобального пошуку
export interface GlobalSearchParams {
  types?: SearchType[];
  workspaceId?: string;
  limit?: number;
}
