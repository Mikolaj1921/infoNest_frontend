'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

// import icons
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faSort,
  faChevronDown,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';

// ua: Імпорти логіки, хуків та компонентів фічі воркспейсів
import { useWorkspaces } from '@/features/workspaces/hooks/useWorkspaces';

// ua: компоненти для відображення станів завантаження та порожнього стану
import { WorkspaceCard } from '@/features/workspaces/components/WorkspaceCard';
import { WorkspacesSkeleton } from '@/features/workspaces/components/WorkspacesSkeleton';
import { WorkspacesEmptyState } from '@/features/workspaces/components/WorkspacesEmptyState';

// modal для створення нового воркспейсу
import { CreateWorkspaceModal } from '@/features/workspaces/components/CreateWorkspaceModal';

// ua: типи варіантів сортування воркспейсів
type WorkspaceSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'created-desc'
  | 'created-asc'
  | 'updated-desc'
  | 'updated-asc';

// ua: доступні варіанти сортування
const workspaceSortOptions: {
  value: WorkspaceSortOption;
  label: string;
}[] = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'created-desc', label: 'Created (newest first)' },
  { value: 'created-asc', label: 'Created (oldest first)' },
  { value: 'updated-desc', label: 'Updated (newest first)' },
  { value: 'updated-asc', label: 'Updated (oldest first)' },
];

export default function WorkspacesPage() {
  // ua: отримання даних воркспейсів та стани завантаження/помилок через кастом-хук
  const { data: workspaces, isLoading } = useWorkspaces();

  // ua: стан для керування відкриттям модалки створення воркспейсу
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // ua: стан вибраного способу сортування
  const [workspaceSort, setWorkspaceSort] =
    useState<WorkspaceSortOption>('name-asc');

  // ua: стан відкриття меню сортування
  const [isSortOpen, setIsSortOpen] = useState(false);

  // ua: посилання на весь dropdown для перевірки кліків поза ним
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // ua: закриття меню при кліку поза dropdown або натисканні Escape
  useEffect(() => {
    if (!isSortOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSortOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSortOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortOpen]);

  // ua: отримання активного варіанта сортування
  const activeSortOption = workspaceSortOptions.find(
    (option) => option.value === workspaceSort,
  );

  // ua: сортування воркспейсів відповідно до вибраного критерію
  const sortedWorkspaces = useMemo(() => {
    if (!workspaces) return [];

    return [...workspaces].sort((a, b) => {
      switch (workspaceSort) {
        case 'name-asc':
          return a.name.localeCompare(b.name);

        case 'name-desc':
          return b.name.localeCompare(a.name);

        case 'created-desc':
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

        case 'created-asc':
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );

        case 'updated-desc':
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );

        case 'updated-asc':
          return (
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          );

        default:
          return 0;
      }
    });
  }, [workspaces, workspaceSort]);

  // loading state
  if (isLoading) {
    return <WorkspacesSkeleton />;
  }

  // empty state
  if (!workspaces || workspaces.length === 0) {
    return <WorkspacesEmptyState />;
  }

  // ua: основний UI для відображення списку воркспейсів користувача
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-0.5 text-left">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Workspaces
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a workspace to access your structured database
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* ua: меню сортування воркспейсів */}
          <div className="relative" ref={sortDropdownRef}>
            <button
              type="button"
              onClick={() => setIsSortOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-accent cursor-pointer"
            >
              <FontAwesomeIcon
                icon={faSort}
                className="text-muted-foreground"
              />
              <span>{activeSortOption?.label ?? 'Sort'}</span>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`text-muted-foreground text-[10px] ${
                  isSortOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg">
                {workspaceSortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setWorkspaceSort(option.value);
                      setIsSortOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                      workspaceSort === option.value
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <span>{option.label}</span>
                    {workspaceSort === option.value && (
                      <FontAwesomeIcon
                        icon={faCheck}
                        className="text-primary"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition-all cursor-pointer shrink-0"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedWorkspaces.map((workspace) => (
          <WorkspaceCard key={workspace.id} workspace={workspace} />
        ))}
      </div>

      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
