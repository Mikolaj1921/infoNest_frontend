// workscape main page - docs, kanban & whiteboard

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFolderOpen,
  faTasks,
  faPlus,
  faChalkboard,
  faFileLines,
  faFolder,
  faPen,
  faTrash,
  faSort,
  faChevronDown,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
// dnd libs
import { DragDropProvider } from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';
// tanstack
import { useQueryClient } from '@tanstack/react-query';
// kanban hooks
import {
  useWorkspaceKanban,
  useCreateColumn,
  useReorderTasks,
  useReorderCategories,
} from '@/features/kanban/hooks/useKanbanData';
import { useWorkspaceStructure } from '@/features/workspaces/hooks/useWorkspaceStructure';
// modals
import { BoardColumn } from '@/features/kanban/components/BoardColumn';
// whiteboard
import WhiteboardWrapper from '@/features/whiteboard/components/WhiteboardWrapper';
//import type { WhiteboardElements } from '@/features/whiteboard/components/WhiteboardCanvas';
// usemodal
import { useModal } from '@/hooks/use-modal-store';
// kanban
import { BoardTask, TaskCategory } from '@/types/kanban';

type SortOption =
  | 'name-asc'
  | 'name-desc'
  | 'created-desc'
  | 'created-asc'
  | 'updated-desc'
  | 'updated-asc';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'created-desc', label: 'Created (newest first)' },
  { value: 'created-asc', label: 'Created (oldest first)' },
  { value: 'updated-desc', label: 'Updated (newest first)' },
  { value: 'updated-asc', label: 'Updated (oldest first)' },
];

type SortableItem = {
  createdAt: string;
  updatedAt: string;
};

// ua: спільна функція сортування категорій і документів
function sortItems<T extends SortableItem>(
  items: T[],
  option: SortOption,
  getName: (item: T) => string,
): T[] {
  return [...items].sort((a, b) => {
    switch (option) {
      case 'name-asc':
        return getName(a).localeCompare(getName(b), undefined, {
          sensitivity: 'base',
        });
      case 'name-desc':
        return getName(b).localeCompare(getName(a), undefined, {
          sensitivity: 'base',
        });
      case 'created-desc':
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      case 'created-asc':
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      case 'updated-desc':
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      case 'updated-asc':
        return Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
      default:
        return 0;
    }
  });
}

// ua: спільний dropdown сортування з автозакриттям поза меню та клавішею Escape
function SortDropdown({
  value,
  onChange,
  label,
}: {
  value: SortOption;
  onChange: (value: SortOption) => void;
  label: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const selectedOption =
    SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={label}
        className="flex items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent"
      >
        <FontAwesomeIcon icon={faSort} className="h-3 w-3" />
        <span className="max-w-[150px] truncate">{selectedOption.label}</span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`h-3 w-3 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-border bg-popover p-1.5 shadow-xl"
        >
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={value === option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                value === option.value
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              <span>{option.label}</span>
              {value === option.value && (
                <FontAwesomeIcon icon={faCheck} className="ml-2 h-3 w-3" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type TaskGroups = Record<string, BoardTask[]>;
type SortableColumn = {
  id: string;
  column: TaskCategory;
};
type WorkspaceTab = 'documents' | 'kanban' | 'whiteboard';

function cloneGroups(groups: TaskGroups): TaskGroups {
  return Object.fromEntries(
    Object.entries(groups).map(([columnId, tasks]) => [columnId, [...tasks]]),
  );
}

function groupsFromCategories(categories: TaskCategory[]): TaskGroups {
  return Object.fromEntries(
    categories.map((column) => [column.id, [...(column.boardTasks ?? [])]]),
  );
}

export default function WorkspacePage() {
  const params = useParams();
  const workspaceId = typeof params.id === 'string' ? params.id : '';

  const router = useRouter();
  const searchParams = useSearchParams();

  const { onOpen } = useModal();
  const queryClient = useQueryClient();
  const queryKey = ['workspace-kanban', workspaceId];

  const { data: categories, isLoading } = useWorkspaceKanban(workspaceId);
  const {
    data: documentCategories,
    isLoading: isDocumentsLoading,
    isError: isDocumentsError,
  } = useWorkspaceStructure(workspaceId);

  // ua: окремі налаштування сортування для категорій і документів кожної категорії
  const [categorySort, setCategorySort] = useState<SortOption>('name-asc');
  const [documentSortByCategory, setDocumentSortByCategory] = useState<
    Record<string, SortOption>
  >({});

  // ua: сортування виконується локально, початкові масиви з React Query не мутуються
  const sortedDocumentCategories = useMemo(() => {
    if (!documentCategories) return [];

    const categoriesWithSortedDocuments = documentCategories.map(
      (category) => ({
        ...category,
        documents: sortItems(
          category.documents,
          documentSortByCategory[category.id] ?? 'name-asc',
          (document) => document.title,
        ),
      }),
    );

    return sortItems(
      categoriesWithSortedDocuments,
      categorySort,
      (category) => category.name,
    );
  }, [documentCategories, categorySort, documentSortByCategory]);

  const handleDocumentSortChange = (categoryId: string, option: SortOption) => {
    setDocumentSortByCategory((current) => ({
      ...current,
      [categoryId]: option,
    }));
  };

  const createColumnMutation = useCreateColumn(workspaceId);
  const reorderTasksMutation = useReorderTasks(workspaceId);
  const reorderCategoriesMutation = useReorderCategories(workspaceId);

  // ua: активна вкладка синхронізована з URL, щоб Sidebar міг відкривати потрібний розділ
  const tabParam = searchParams.get('tab');

  const activeTab: WorkspaceTab =
    tabParam === 'kanban' || tabParam === 'whiteboard' ? tabParam : 'documents';

  // ua: зміна вкладки оновлює URL без повного перезавантаження сторінки
  const handleTabChange = (tab: WorkspaceTab) => {
    const nextParams = new URLSearchParams(searchParams.toString());

    if (tab === 'documents') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', tab);
    }

    const query = nextParams.toString();

    router.replace(`/workspaces/${workspaceId}${query ? `?${query}` : ''}`, {
      scroll: false,
    });
  };

  const [dragGroups, setDragGroups] = useState<TaskGroups | null>(null);
  // ua: локальний порядок колонок під час перетягування
  const [dragColumns, setDragColumns] = useState<TaskCategory[] | null>(null);

  const columnGroupsRef = useRef<SortableColumn[]>([]);
  const activeDragTypeRef = useRef<'task' | 'column' | null>(null);

  // whiteboard - тимчасовий локальний стан до інтеграції з бекендом
  //const [whiteboardElements, setWhiteboardElements] =
  //useState<WhiteboardElements>([]);

  const groupsRef = useRef<TaskGroups>({});
  const snapshotRef = useRef<TaskGroups | null>(null);
  const draggingRef = useRef(false);

  // ua: початок перетягування завдання або колонки
  const handleDragStart = (
    event: Parameters<
      NonNullable<React.ComponentProps<typeof DragDropProvider>['onDragStart']>
    >[0],
  ) => {
    if (!categories) return;

    const source = event.operation.source;

    if (!source) return;

    // ua: окрема ініціалізація перетягування колонок
    if (String(source.id).startsWith('column:')) {
      activeDragTypeRef.current = 'column';

      columnGroupsRef.current = categories.map((column) => ({
        id: `column:${column.id}`,
        column,
      }));

      setDragColumns(categories);

      void queryClient.cancelQueries({ queryKey });

      return;
    }

    // ua: наявна ініціалізація перетягування тасок
    activeDragTypeRef.current = 'task';

    const initialGroups = groupsFromCategories(categories);

    groupsRef.current = initialGroups;
    snapshotRef.current = cloneGroups(initialGroups);
    draggingRef.current = true;

    setDragGroups(initialGroups);

    void queryClient.cancelQueries({ queryKey });
  };

  // ua: оновлення локального порядку під час перетягування
  const handleDragOver = (
    event: Parameters<
      NonNullable<React.ComponentProps<typeof DragDropProvider>['onDragOver']>
    >[0],
  ) => {
    // ua: перетягування колонок
    if (activeDragTypeRef.current === 'column') {
      const nextColumns = move(
        columnGroupsRef.current,
        event,
      ) as SortableColumn[];

      columnGroupsRef.current = nextColumns;

      setDragColumns(nextColumns.map((item) => item.column));

      return;
    }

    // ua: наявне перетягування тасок
    if (activeDragTypeRef.current !== 'task' || !draggingRef.current) {
      return;
    }

    const nextGroups = move(groupsRef.current, event) as TaskGroups;

    const normalizedGroups: TaskGroups = Object.fromEntries(
      Object.entries(nextGroups).map(([columnId, tasks]) => [
        columnId,
        tasks.map((task) => ({
          ...task,
          columnId,
        })),
      ]),
    );

    groupsRef.current = normalizedGroups;
    setDragGroups(normalizedGroups);
  };

  // handler dnd - ua: завершення перетягування колонок або тасок
  const handleDragEnd = (
    event: Parameters<
      NonNullable<React.ComponentProps<typeof DragDropProvider>['onDragEnd']>
    >[0],
  ) => {
    // ua: скасування перетягування
    if (event.canceled) {
      snapshotRef.current = null;
      draggingRef.current = false;
      activeDragTypeRef.current = null;

      setDragGroups(null);
      setDragColumns(null);

      return;
    }

    const source = event.operation.source;

    if (!source || !isSortable(source)) {
      snapshotRef.current = null;
      draggingRef.current = false;
      activeDragTypeRef.current = null;

      setDragGroups(null);
      setDragColumns(null);

      return;
    }

    // ua: завершення перетягування колонок
    if (activeDragTypeRef.current === 'column') {
      const currentCategories =
        queryClient.getQueryData<TaskCategory[]>(queryKey);

      const orderedColumns = columnGroupsRef.current;

      activeDragTypeRef.current = null;
      setDragColumns(null);

      if (!currentCategories || !orderedColumns.length) {
        return;
      }

      const hasOrderChanged = orderedColumns.some(
        (item, index) => item.column.id !== currentCategories[index]?.id,
      );

      if (!hasOrderChanged) {
        return;
      }

      const previousKanbanData = currentCategories.map((column) => ({
        ...column,
        boardTasks: [...(column.boardTasks ?? [])],
      }));

      const nextCategories = orderedColumns.map((item, index) => ({
        ...item.column,
        position: index,
      }));

      // ua: оптимістичне оновлення порядку колонок
      queryClient.setQueryData(queryKey, nextCategories);

      // ua: збереження нового порядку на бекенді
      reorderCategoriesMutation.mutate({
        categories: nextCategories.map((column, index) => ({
          id: column.id,
          position: index,
        })),
        previousKanbanData,
      });

      return;
    }

    // ua: завершення перетягування тасок
    activeDragTypeRef.current = null;

    const initialColumnId = String(source.initialGroup ?? '');
    const destinationColumnId = String(source.group ?? '');

    const currentCategories =
      queryClient.getQueryData<TaskCategory[]>(queryKey);

    const snapshot = snapshotRef.current;

    snapshotRef.current = null;
    draggingRef.current = false;
    setDragGroups(null);

    if (
      !currentCategories ||
      !snapshot ||
      !initialColumnId ||
      !destinationColumnId
    ) {
      return;
    }

    const previousKanbanData = currentCategories.map((column) => ({
      ...column,
      boardTasks: [...(column.boardTasks ?? [])],
    }));

    const affectedColumns = new Set([initialColumnId, destinationColumnId]);

    const nextCategories = currentCategories.map((column) => {
      const tasks = groupsRef.current[column.id];

      if (!tasks) return column;

      return {
        ...column,
        boardTasks: tasks.map((task, index) => ({
          ...task,
          columnId: column.id,
          position: index,
        })),
      };
    });

    const reorderedTasks = nextCategories
      .filter((column) => affectedColumns.has(column.id))
      .flatMap((column) =>
        column.boardTasks.map((task, index) => ({
          id: task.id,
          position: index,
          columnId: column.id,
        })),
      );

    queryClient.setQueryData(queryKey, nextCategories);

    reorderTasksMutation.mutate({
      tasks: reorderedTasks,
      previousKanbanData,
    });
  };

  const handleAddColumn = () => {
    onOpen('createTaskColumn');
  };

  // ua: відображення колонок з врахуванням поточного перетягування
  const displayedCategories = (dragColumns ?? categories)?.map((column) => ({
    ...column,
    boardTasks: dragGroups?.[column.id] ?? column.boardTasks ?? [],
  }));

  return (
    <div className="flex flex-1 flex-col p-6 h-full bg-background">
      <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-6">
        <div className="flex items-center gap-1.5 bg-secondary/40 p-1 rounded-xl border border-border/10">
          <button
            type="button"
            onClick={() => handleTabChange('documents')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'documents'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faFolderOpen} className="h-3.5 w-3.5" />
            <span>Documents</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('kanban')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'kanban'
                ? 'bg-background text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faTasks} className="h-3.5 w-3.5" />
            <span>Tasks Kanban</span>
          </button>

          {/* whiteboard - перехід до графічного полотна */}
          <button
            type="button"
            onClick={() => handleTabChange('whiteboard')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === 'whiteboard'
                ? 'bg-background text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faChalkboard} className="h-3.5 w-3.5" />
            <span>Whiteboard</span>
          </button>
        </div>

        {/* workspace id - test check
        <div className="text-[10px] text-muted-foreground/40 font-mono tracking-wider bg-secondary/20 px-2.5 py-1 rounded-md border border-border/55">
          Workspace ID: {workspaceId}
        </div>
        */}
      </div>

      {/* fix: Add functional to doc page*/}
      {activeTab === 'documents' && (
        <div className="flex-1 min-h-0 overflow-y-auto space-y-6 text-left">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Documents
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse your knowledge base and organize documents by category.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {documentCategories?.length ? (
                <SortDropdown
                  value={categorySort}
                  onChange={setCategorySort}
                  label="Sort categories"
                />
              ) : null}
              <button
                type="button"
                onClick={() => onOpen('createCategory')}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                <span>New Category</span>
              </button>
            </div>
          </div>

          {isDocumentsLoading ? (
            <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
              Loading documents...
            </div>
          ) : isDocumentsError ? (
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
              <p className="text-sm font-medium text-destructive">
                Failed to load documents.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Please try again in a moment.
              </p>
            </div>
          ) : documentCategories?.length ? (
            <div className="space-y-6">
              {sortedDocumentCategories.map((category) => (
                <section
                  key={category.id}
                  className="overflow-hidden rounded-2xl border border-border/60 bg-card/40"
                >
                  <div className="flex items-center gap-3 border-b border-border/40 bg-secondary/20 px-4 py-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <FontAwesomeIcon icon={faFolder} className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-foreground">
                        {category.name}
                      </h3>

                      <p className="text-xs text-muted-foreground">
                        {category.documents.length}{' '}
                        {category.documents.length === 1
                          ? 'document'
                          : 'documents'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {category.documents.length > 0 && (
                        <SortDropdown
                          value={
                            documentSortByCategory[category.id] ?? 'name-asc'
                          }
                          onChange={(option) =>
                            handleDocumentSortChange(category.id, option)
                          }
                          label={`Sort documents in ${category.name}`}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onOpen('editCategory', {
                            categoryId: category.id,
                            categoryName: category.name,
                          })
                        }
                        className="flex items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:text-primary"
                        title={`Edit category ${category.name}`}
                        aria-label={`Edit category ${category.name}`}
                      >
                        <FontAwesomeIcon icon={faPen} className="h-3 w-3" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpen('deleteCategory', {
                            categoryId: category.id,
                            categoryName: category.name,
                          })
                        }
                        className="flex items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs font-semibold text-destructive transition hover:bg-destructive/5"
                        title={`Delete category ${category.name}`}
                        aria-label={`Delete category ${category.name}`}
                      >
                        <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpen('createDocument', {
                            categoryId: category.id,
                            categoryName: category.name,
                          })
                        }
                        className="flex shrink-0 items-center gap-2 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:text-primary"
                        title={`Add document to ${category.name}`}
                      >
                        <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                        <span className="hidden sm:inline">Add Document</span>
                      </button>
                    </div>
                  </div>

                  {category.documents.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
                      {category.documents.map((doc) => (
                        <Link
                          key={doc.id}
                          href={`/workspaces/${workspaceId}/documents/${doc.id}`}
                          className="group flex min-w-0 items-center gap-3 rounded-xl border border-border/50 bg-background/50 p-3 transition hover:border-primary/30 hover:bg-accent/30"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <FontAwesomeIcon
                              icon={faFileLines}
                              className="h-4 w-4"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                              {doc.title}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Open document
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-5 text-xs italic text-muted-foreground">
                      This category is empty.
                    </p>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <FontAwesomeIcon icon={faFolderOpen} className="h-5 w-5" />
              </div>

              <h3 className="mt-4 text-base font-bold text-foreground">
                Your knowledge base is empty
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Create a category in the sidebar to start organizing your
                documents.
              </p>

              <button
                type="button"
                onClick={() => onOpen('createCategory')}
                className="mt-4 flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                Create Category
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'kanban' && (
        <div className="flex-1 flex flex-col min-h-0 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Task board
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Organize tasks into columns, track progress, and manage your
                workflow.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddColumn}
              disabled={isLoading || createColumnMutation.isPending}
              className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer"
            >
              <FontAwesomeIcon className="text-[10px]" icon={faPlus} />
              <span>Add Column</span>
            </button>
          </div>

          <DragDropProvider
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div
              className={`kanban-board-scroll flex-1 min-h-0 overflow-auto pb-4 flex items-start gap-4 select-none ${
                reorderTasksMutation.isPending ||
                reorderCategoriesMutation.isPending
                  ? 'pointer-events-none'
                  : ''
              }`}
            >
              {isLoading ? (
                <div className="text-xs font-medium text-muted-foreground animate-pulse p-2">
                  Loading board structure...
                </div>
              ) : displayedCategories?.length ? (
                displayedCategories.map((column, index) => (
                  <BoardColumn
                    key={column.id}
                    column={column}
                    index={index}
                    onAddTask={(columnId) =>
                      onOpen('createBoardTask', { columnId })
                    }
                  />
                ))
              ) : (
                <div className="text-xs italic text-muted-foreground/60 p-2">
                  Columns not yet created. Click &quot;Add Column&quot; to
                  initialize the board.
                </div>
              )}
            </div>
          </DragDropProvider>
        </div>
      )}

      {/* whiteboard component*/}
      {activeTab === 'whiteboard' && (
        <div className="flex-1 flex flex-col min-h-0 space-y-4 text-left">
          <div className="flex-1 min-h-[500px]">
            <WhiteboardWrapper workspaceId={workspaceId} />
          </div>
        </div>
      )}
    </div>
  );
}
