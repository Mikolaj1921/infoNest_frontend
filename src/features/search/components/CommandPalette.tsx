'use client';

// ua: компонент для глобал пошуку

import { useState } from 'react';
import { Command } from 'cmdk';

import { useGlobalSearch } from '../hooks/useGlobalSearch';
import type { SearchDocument, SearchCategory } from '@/types/search';

// ua: властивості
interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDocument?: (document: SearchDocument) => void;
  onSelectCategory?: (category: SearchCategory) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectDocument,
  onSelectCategory,
}: CommandPaletteProps) {
  // ua: локал стан пошукового запиту
  const [query, setQuery] = useState('');

  // ua: отримання результатів глобального пошуку
  const { results, isLoading, isError } = useGlobalSearch(query, isOpen);

  // ua: закриття палітри з очищенням пошукового запиту
  const handleClose = () => {
    setQuery('');
    onClose();
  };

  // ua: обробки

  // ua: обробка вибору документа
  const handleDocumentSelect = (document: SearchDocument) => {
    onSelectDocument?.(document);
    handleClose();
  };

  // ua: обробка вибору категорії
  const handleCategorySelect = (category: SearchCategory) => {
    onSelectCategory?.(category);
    handleClose();
  };

  // ua: не відображаємо компонент, якщо він закритий
  if (!isOpen) return null;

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
              placeholder="Search documents and categories..."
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
                {/* ua: група документів */}
                {results.documents.length > 0 && (
                  <Command.Group
                    heading="Documents"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {results.documents.map((document) => (
                      <Command.Item
                        key={document.id}
                        value={`document-${document.id}`}
                        onSelect={() => handleDocumentSelect(document)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {document.title}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          {document.category.name}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: група категорій */}
                {results.categories.length > 0 && (
                  <Command.Group
                    heading="Categories"
                    className="mb-2 px-2 text-xs font-medium text-muted-foreground"
                  >
                    {results.categories.map((category) => (
                      <Command.Item
                        key={category.id}
                        value={`category-${category.id}`}
                        onSelect={() => handleCategorySelect(category)}
                        className="flex cursor-pointer flex-col items-start gap-1 rounded-md px-3 py-3 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground"
                      >
                        <span className="font-medium text-foreground">
                          {category.name}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          Category
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* ua: стан для пустих результатів */}
                {results.totalResults === 0 && (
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
