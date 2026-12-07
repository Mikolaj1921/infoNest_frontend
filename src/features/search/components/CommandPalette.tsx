'use client';

// ua: компонент для глобального пошуку

import { useState } from 'react';
import { Command } from 'cmdk';

import { useGlobalSearch } from '../hooks/useGlobalSearch';
import type {
  SearchWorkspace,
  SearchDocument,
  SearchContentMatch,
  SearchCategory,
  SearchTaskCategory,
  SearchTask,
  SearchFile,
} from '@/types/search';

// ua: властивості
interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWorkspace?: (workspace: SearchWorkspace) => void;
  onSelectDocument?: (document: SearchDocument) => void;
  onSelectContentMatch?: (
    contentMatch: SearchContentMatch,
    query: string,
  ) => void;
  onSelectCategory?: (category: SearchCategory) => void;
  onSelectTaskCategory?: (category: SearchTaskCategory) => void;
  onSelectTask?: (task: SearchTask) => void;
  onSelectFile?: (file: SearchFile) => void;
}

// ua: підсвічування пошукового запиту в тексті
const renderHighlightedText = (text: string, query: string) => {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) return text;

  const escapedQuery = normalizedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'));

  return parts.map((part, index) => {
    const isMatch =
      part.toLocaleLowerCase() === normalizedQuery.toLocaleLowerCase();

    return isMatch ? (
      <mark
        key={`${index}-${part}`}
        className="rounded-sm bg-primary/20 px-0.5 font-semibold text-foreground"
      >
        {part}
      </mark>
    ) : (
      <span key={`${index}-${part}`}>{part}</span>
    );
  });
};

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectWorkspace,
  onSelectDocument,
  onSelectContentMatch,
  onSelectCategory,
  onSelectTaskCategory,
  onSelectTask,
  onSelectFile,
}: CommandPaletteProps) {
  // ua: локальний стан пошукового запиту
  const [query, setQuery] = useState('');

  // ua: отримання результатів глобального пошуку
  const { results, isLoading, isError } = useGlobalSearch(query, isOpen);

  const workspaces = results?.workspaces ?? [];
  const contentMatches: SearchContentMatch[] = results?.contentMatches ?? [];
  const documents = results?.documents ?? [];
  const categories = results?.categories ?? [];
  const taskCategories = results?.taskCategories ?? [];
  const tasks = results?.tasks ?? [];
  const files = results?.files ?? [];

  // ua: закриття палітри з очищенням пошукового запиту
  const handleClose = () => {
    setQuery('');
    onClose();
  };

  // ua: обробка вибору робочого простору
  const handleWorkspaceSelect = (workspace: SearchWorkspace) => {
    onSelectWorkspace?.(workspace);
    handleClose();
  };

  // ua: обробка вибору документа
  const handleDocumentSelect = (document: SearchDocument) => {
    onSelectDocument?.(document);
    handleClose();
  };

  // ua: обробка вибору збігу в тексті документа
  const handleContentMatchSelect = (contentMatch: SearchContentMatch) => {
    onSelectContentMatch?.(contentMatch, query.trim());
    handleClose();
  };

  // ua: обробка вибору категорії документа
  const handleCategorySelect = (category: SearchCategory) => {
    onSelectCategory?.(category);
    handleClose();
  };

  // ua: обробка вибору Kanban-категорії
  const handleTaskCategorySelect = (category: SearchTaskCategory) => {
    onSelectTaskCategory?.(category);
    handleClose();
  };

  // ua: обробка вибору Kanban-завдання
  const handleTaskSelect = (task: SearchTask) => {
    onSelectTask?.(task);
    handleClose();
  };

  // ua: обробка вибору файлу
  const handleFileSelect = (file: SearchFile) => {
    onSelectFile?.(file);
    handleClose();
  };

  // ua: не відображаємо компонент, якщо він закритий
  if (!isOpen) return null;

  const hasResults =
    workspaces.length > 0 ||
    contentMatches.length > 0 ||
    documents.length > 0 ||
    categories.length > 0 ||
    taskCategories.length > 0 ||
    tasks.length > 0 ||
    files.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[15vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={handleClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          handleClose();
        }
      }}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <Command shouldFilter={false} loop className="w-full">
          {/* ua: поле введення пошукового запиту */}
          <div className="flex items-center border-b border-border px-4">
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search everything..."
              className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          {/* ua: список результатів пошуку */}
          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            {/* ua: початковий стан */}
            {query.trim().length < 2 && (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                Start typing at least 2 characters to search
              </div>
            )}

            {/* ua: стан завантаження */}
            {query.trim().length >= 2 && isLoading && (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                Searching...
              </div>
            )}

            {/* ua: стан помилки */}
            {query.trim().length >= 2 && !isLoading && isError && (
              <div className="px-4 py-10 text-center text-sm text-destructive">
                Something went wrong. Please try again.
              </div>
            )}

            {/* ua: відображення результатів */}
            {query.trim().length >= 2 && !isLoading && !isError && results && (
              <>
                {/* ua: група робочих просторів */}
                {workspaces.length > 0 && (
                  <Command.Group
                    heading="Workspaces"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {workspaces.map((workspace) => (
                      <Command.Item
                        key={workspace.id}
                        value={`workspace-${workspace.id}`}
                        onSelect={() => handleWorkspaceSelect(workspace)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(workspace.name, query)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Workspace
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група збігів у вмісті документів */}
                {contentMatches.length > 0 && (
                  <Command.Group
                    heading="Content matches"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {contentMatches.map((contentMatch) => (
                      <Command.Item
                        key={`content-${contentMatch.document.id}`}
                        value={`content-${contentMatch.document.id}`}
                        onSelect={() => {
                          handleContentMatchSelect(contentMatch);
                        }}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span
                          className="font-medium text-foreground"
                          onClick={() => window.alert('CONTENT MATCH CLICKED')}
                        >
                          {contentMatch.document.title}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          {contentMatch.document.category.name}
                        </span>

                        <span className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {renderHighlightedText(contentMatch.snippet, query)}
                        </span>

                        <span className="text-xs text-muted-foreground/70">
                          {contentMatch.matchCount}{' '}
                          {contentMatch.matchCount === 1 ? 'match' : 'matches'}{' '}
                          in document content
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група документів, знайдених за назвою */}
                {documents.length > 0 && (
                  <Command.Group
                    heading="Documents"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {documents.map((document) => (
                      <Command.Item
                        key={document.id}
                        value={`document-${document.id}`}
                        onSelect={() => handleDocumentSelect(document)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(document.title, query)}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          {document.category.name}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група категорій документів */}
                {categories.length > 0 && (
                  <Command.Group
                    heading="Categories"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {categories.map((category) => (
                      <Command.Item
                        key={category.id}
                        value={`category-${category.id}`}
                        onSelect={() => handleCategorySelect(category)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(category.name, query)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Document category
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група Kanban-категорій */}
                {taskCategories.length > 0 && (
                  <Command.Group
                    heading="Kanban columns"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {taskCategories.map((category) => (
                      <Command.Item
                        key={category.id}
                        value={`task-category-${category.id}`}
                        onSelect={() => handleTaskCategorySelect(category)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(category.name, query)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Kanban column
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група Kanban-завдань */}
                {tasks.length > 0 && (
                  <Command.Group
                    heading="Tasks"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {tasks.map((task) => (
                      <Command.Item
                        key={task.id}
                        value={`task-${task.id}`}
                        onSelect={() => handleTaskSelect(task)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(task.title, query)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {task.column.name}
                        </span>
                        {task.description && (
                          <span className="line-clamp-2 text-xs text-muted-foreground">
                            {renderHighlightedText(task.description, query)}
                          </span>
                        )}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група прикріплених файлів */}
                {files.length > 0 && (
                  <Command.Group
                    heading="Files"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {files.map((file) => (
                      <Command.Item
                        key={file.id}
                        value={`file-${file.id}`}
                        onSelect={() => handleFileSelect(file)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {renderHighlightedText(file.fileName, query)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Attached to: {file.document.title}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: стан для порожніх результатів */}
                {!hasResults && (
                  <Command.Empty className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No results found
                  </Command.Empty>
                )}
              </>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
