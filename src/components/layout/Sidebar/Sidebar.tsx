'use client';

// ua: для керування станом меню та шириною сайдбару
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

// ua: Імпорти навігації Next.js та Zustand-стору
import Link from 'next/link';
import { useParams, usePathname, useSearchParams } from 'next/navigation';

// zustand store
import { useAuthUser } from '@/store/useAuthStore';

// ua: custom hook для отримання списку воркспейсів
import { useWorkspaces } from '@/features/workspaces/hooks/useWorkspaces';

// ua: UI components
import { useModal } from '@/hooks/use-modal-store';

import { CreateWorkspaceModal } from '@/features/workspaces/components/CreateWorkspaceModal';

// ua: custom hook для отримання структури воркспейсу (кат + док)
import { useWorkspaceStructure } from '@/features/workspaces/hooks/useWorkspaceStructure';

// ua: для відображення станів завантаження та помилок
import { SidebarSkeleton } from '@/components/ui/skeletons/SidebarSkeleton';

// ua: для відображення дерева навігації по кат + док
import { NavTree } from '@/features/documents/components/NavTree';

// Імпорти іконок
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faChevronRight,
  faGear,
  faHouse,
  faMagnifyingGlass,
  faBars,
  faXmark,
  faPlus,
  faFolderOpen,
  faTasks,
  faChalkboard,
  faEllipsisVertical,
  faPen,
  faTrash,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';

type WorkspaceSection = 'documents' | 'kanban' | 'whiteboard';

// ua: варіанти сортування воркспейсів у сайдбарі
type WorkspaceSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'created-desc'
  | 'created-asc'
  | 'updated-desc'
  | 'updated-asc';

// ua: доступні варіанти сортування воркспейсів
const workspaceSortOptions: {
  value: WorkspaceSortOption;
  label: string;
}[] = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'created-desc', label: 'Created: newest' },
  { value: 'created-asc', label: 'Created: oldest' },
  { value: 'updated-desc', label: 'Updated: newest' },
  { value: 'updated-asc', label: 'Updated: oldest' },
];

type WorkspaceNavigationProps = {
  workspace: {
    id: string;
    name: string;
  };
  isOwner: boolean;
  isExpanded: boolean;
  activeWorkspaceId: string;
  activeSection: WorkspaceSection;
  onToggle: () => void;
  onSectionClick: () => void;
  onCreateCategory: () => void;
};

// ua: дерево документів конкретного воркспейсу
const WorkspaceDocuments = ({
  workspaceId,
  isActiveWorkspace,
}: {
  workspaceId: string;
  isActiveWorkspace: boolean;
}) => {
  const { data: categories, isLoading } = useWorkspaceStructure(workspaceId);

  // ua: локальний пошуковий запит для дерева документів
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-2">
      {/* ua: поле пошуку категорій та документів */}
      <div className="relative px-2">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="absolute left-4 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground/60"
        />

        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search folders and documents..."
          aria-label="Search folders and documents"
          className="h-8 w-full rounded-md border border-border/60 bg-background/50 pl-8 pr-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/20"
        />
      </div>

      {isLoading ? (
        <SidebarSkeleton />
      ) : !categories || categories.length === 0 ? (
        <div className="px-3 py-2 text-xs italic text-muted-foreground/50">
          No categories found
        </div>
      ) : (
        <>
          {isActiveWorkspace && (
            <div className="mb-1 flex justify-end px-2">
              <button
                type="button"
                onClick={() => {
                  // Створення категорії викликається через modal store
                  window.dispatchEvent(
                    new CustomEvent('infonest:create-category'),
                  );
                }}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
            </div>
          )}

          <NavTree categories={categories} searchQuery={searchQuery} />
        </>
      )}
    </div>
  );
};

// ua: навігація всередині окремого воркспейсу
const WorkspaceNavigation = ({
  workspace,
  isOwner,
  isExpanded,
  activeWorkspaceId,
  activeSection,
  onToggle,
  onSectionClick,
  onCreateCategory,
}: WorkspaceNavigationProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { onOpen } = useModal();

  const [isActionsOpen, setIsActionsOpen] = useState(false);

  // ua: посилання на кнопку та меню дій воркспейсу
  const actionsRef = useRef<HTMLDivElement>(null);

  // ua: закриття меню при кліку за його межами або натисканні Escape
  useEffect(() => {
    if (!isActionsOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (
        target instanceof Node &&
        actionsRef.current &&
        !actionsRef.current.contains(target)
      ) {
        setIsActionsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsActionsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isActionsOpen]);

  const isActiveWorkspace = activeWorkspaceId === workspace.id;
  const currentTab = searchParams.get('tab');
  const selectedSection: WorkspaceSection =
    currentTab === 'kanban' || currentTab === 'whiteboard'
      ? currentTab
      : 'documents';

  const workspaceHref = `/workspaces/${workspace.id}`;

  const sections: {
    id: WorkspaceSection;
    label: string;
    icon: typeof faFolderOpen;
    tab?: string;
  }[] = [
    {
      id: 'documents',
      label: 'Documents',
      icon: faFolderOpen,
    },
    {
      id: 'kanban',
      label: 'Tasks (Kanban)',
      icon: faTasks,
      tab: 'kanban',
    },
    {
      id: 'whiteboard',
      label: 'Whiteboard',
      icon: faChalkboard,
      tab: 'whiteboard',
    },
  ];

  // ua: відкриття модалки редагування воркспейсу
  const handleEditWorkspace = () => {
    setIsActionsOpen(false);

    onOpen('editWorkspace', {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
    });
  };

  // ua: відкриття модалки видалення воркспейсу
  const handleDeleteWorkspace = () => {
    setIsActionsOpen(false);

    onOpen('deleteWorkspace', {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
    });
  };

  return (
    <div className={`relative mb-1 ${isActionsOpen ? 'z-50' : 'z-0'}`}>
      {/* ua: кнопка розгортання воркспейсу */}
      <div className="group relative flex items-center rounded-lg hover:bg-accent/20">
        <button
          type="button"
          onClick={onToggle}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 pr-9 text-left text-sm font-medium ${
            isActiveWorkspace
              ? 'text-foreground'
              : 'text-muted-foreground group-hover:text-foreground'
          }`}
          aria-expanded={isExpanded}
        >
          <FontAwesomeIcon
            icon={isExpanded ? faChevronDown : faChevronRight}
            className="h-3 w-3 shrink-0 text-muted-foreground"
          />

          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
            {getInitials(workspace.name)}
          </span>

          <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
        </button>

        {/* ua: меню керування воркспейсом доступне тільки власнику */}
        {isOwner && (
          <div
            ref={actionsRef}
            className="absolute right-1 top-1/2 z-10 -translate-y-1/2"
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIsActionsOpen((previous) => !previous);
              }}
              className={`rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground ${
                isActionsOpen
                  ? 'bg-accent text-foreground opacity-100'
                  : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              }`}
              title="Workspace actions"
              aria-label={`Actions for ${workspace.name}`}
              aria-expanded={isActionsOpen}
            >
              <FontAwesomeIcon
                icon={faEllipsisVertical}
                className="h-3.5 w-3.5"
              />
            </button>

            {isActionsOpen && (
              <>
                <div className="absolute right-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={handleEditWorkspace}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-foreground hover:bg-accent"
                  >
                    <FontAwesomeIcon
                      icon={faPen}
                      className="h-3 w-3 text-muted-foreground"
                    />
                    <span>Rename</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteWorkspace}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-destructive hover:bg-destructive/10"
                  >
                    <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ua: розділи воркспейсу */}
      {isExpanded && (
        <div className="ml-3 border-l border-border/60 pl-2">
          {sections.map((section) => {
            const href = section.tab
              ? `${workspaceHref}?tab=${section.tab}`
              : workspaceHref;

            const isSelected =
              pathname === workspaceHref &&
              isActiveWorkspace &&
              selectedSection === section.id &&
              activeSection === section.id;

            return (
              <div key={section.id}>
                <div className="flex items-center gap-1">
                  <Link
                    href={href}
                    onClick={onSectionClick}
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 text-xs ${
                      isSelected
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-accent/20 hover:text-foreground'
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={section.icon}
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span className="truncate">{section.label}</span>
                  </Link>

                  {section.id === 'documents' && isActiveWorkspace && (
                    <button
                      type="button"
                      onClick={onCreateCategory}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-accent/20 hover:text-foreground"
                      title="Create folder"
                      aria-label={`Create folder in ${workspace.name}`}
                    >
                      <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* ua: дерево категорій і документів */}
                {section.id === 'documents' && (
                  <div className="ml-2">
                    <WorkspaceDocuments
                      workspaceId={workspace.id}
                      isActiveWorkspace={isActiveWorkspace}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* ua: список учасників доступний усім ролям Workspace */}
          <Link
            href={`${workspaceHref}/members`}
            onClick={onSectionClick}
            aria-current={
              pathname === `${workspaceHref}/members` ? 'page' : undefined
            }
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
              pathname === `${workspaceHref}/members`
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-accent/20 hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faUsers} className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Members</span>
          </Link>

          {/* ua: перехід до налаштувань поточного воркспейсу */}
          <Link
            href={`${workspaceHref}/settings`}
            onClick={onSectionClick}
            aria-current={
              pathname === `${workspaceHref}/settings` ? 'page' : undefined
            }
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
              pathname === `${workspaceHref}/settings`
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-accent/20 hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faGear} className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Workspace Settings</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();
  const user = useAuthUser();

  const workspaceId = typeof params?.id === 'string' ? params.id : '';

  const { data: workspaces, isLoading: isWorkspacesLoading } = useWorkspaces();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // ua: стан для мобільного сайдбару
  const [isOpen, setIsOpen] = useState(false);

  // ua: ширина сайдбару для desktop
  const [sidebarWidth, setSidebarWidth] = useState(256);

  // ua: критерій сортування воркспейсів
  const [workspaceSort, setWorkspaceSort] =
    useState<WorkspaceSortOption>('name-asc');

  // ua: стан та посилання для власного меню сортування воркспейсів
  const [isWorkspaceSortOpen, setIsWorkspaceSortOpen] = useState(false);
  const workspaceSortRef = useRef<HTMLDivElement>(null);

  // ua: закриття меню сортування при кліку поза ним або натисканні Escape
  useEffect(() => {
    if (!isWorkspaceSortOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (
        target instanceof Node &&
        workspaceSortRef.current &&
        !workspaceSortRef.current.contains(target)
      ) {
        setIsWorkspaceSortOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsWorkspaceSortOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isWorkspaceSortOpen]);

  // ua: сортування воркспейсів без зміни початкового масиву React Query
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

  // ua: зберігаємо початкові координати перетягування
  const resizeStartRef = useRef<{
    startX: number;
    startWidth: number;
  } | null>(null);

  // ua: зберігаємо стан розгортання кожного воркспейсу
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<
    Record<string, boolean>
  >({});

  // modal store
  const { onOpen } = useModal();

  const tabParam = searchParams.get('tab');
  const activeSection: WorkspaceSection =
    tabParam === 'kanban' || tabParam === 'whiteboard' ? tabParam : 'documents';

  // ua: навігаційна функція для визначення активного лінку
  const isActive = (path: string) => pathname === path;

  // ua: функція для закриття мобільного меню після кліку
  const closeMenu = () => setIsOpen(false);

  // ua: розгортання або згортання воркспейсу
  const toggleWorkspace = (id: string) => {
    setExpandedWorkspaces((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  // ua: початок зміни ширини сайдбару
  const handleResizeStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    event.preventDefault();

    resizeStartRef.current = {
      startX: event.clientX,
      startWidth: sidebarWidth,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  // ua: зміна ширини під час перетягування
  const handleResizeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeStartRef.current) {
      return;
    }

    const delta = event.clientX - resizeStartRef.current.startX;

    const newWidth = Math.min(
      480,
      Math.max(220, resizeStartRef.current.startWidth + delta),
    );

    setSidebarWidth(newWidth);
  };

  // ua: завершення перетягування
  const handleResizeEnd = () => {
    resizeStartRef.current = null;
  };

  // ua: повернення стандартної ширини
  const handleResizeReset = () => {
    setSidebarWidth(256);
  };

  // ua: зміна ширини сайдбару з клавіатури
  const handleResizeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSidebarWidth((width) => Math.max(220, width - 10));
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSidebarWidth((width) => Math.min(480, width + 10));
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setSidebarWidth(220);
    }

    if (event.key === 'End') {
      event.preventDefault();
      setSidebarWidth(480);
    }
  };

  return (
    <>
      {/* mobile menu toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-3 z-50 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-background/80 text-foreground backdrop-blur-md  hover:bg-accent md:hidden"
        aria-label="Toggle Menu"
        aria-expanded={isOpen}
      >
        <FontAwesomeIcon icon={isOpen ? faXmark : faBars} className="h-4 w-4" />
      </button>

      <div
        onClick={closeMenu}
        className={`fixed inset-0 z-40 bg-background/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          isOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Сайдбар для навігації по воркспейсах */}
      <aside
        style={
          {
            '--sidebar-width': `${sidebarWidth}px`,
          } as CSSProperties
        }
        className={`
  fixed inset-y-0 left-0 z-40 flex h-full w-64 flex-col border-r border-border bg-card/95 backdrop-blur-xl transition-transform duration-300
  md:relative md:inset-auto md:z-auto md:h-auto md:w-[var(--sidebar-width)] md:min-w-[220px] md:max-w-[480px] md:flex-shrink-0 md:translate-x-0 md:bg-card/30
  ${isOpen ? 'translate-x-0' : '-translate-x-full'}
`}
      >
        {/* Workspace Switcher */}
        <div className="flex h-16 items-center border-b border-border/40 p-4 pl-16 md:h-auto md:pl-4">
          <Link
            href="/workspaces"
            onClick={closeMenu}
            className="group flex w-full items-center justify-between rounded-lg border border-border bg-background/50 p-2 text-sm font-semibold  hover:bg-accent/10"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary text-[10px] font-bold text-primary-foreground">
                IN
              </div>
              <span className="truncate text-foreground  group-hover:text-primary">
                infoNest Space
              </span>
            </div>

            <FontAwesomeIcon
              icon={faChevronDown}
              className="h-3 w-3 text-muted-foreground"
            />
          </Link>
        </div>

        {/* ua: Головні навігаційні лінки (Home, Search) */}
        <div className="space-y-1 px-3 pt-4">
          <Link
            href="/workspaces"
            onClick={closeMenu}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
              isActive('/workspaces')
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            <FontAwesomeIcon icon={faHouse} className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              closeMenu();

              // ua: відкриття тієї самої глобальної палітри пошуку, що й у Header
              window.dispatchEvent(new Event('infonest:open-global-search'));
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Open global search"
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
            <span>Search</span>

            <kbd className="pointer-events-none ml-auto hidden h-5 select-none items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-sm sm:inline-flex">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* ua: Список воркспейсів та їхні розділи */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          <div className="mb-2 flex select-none items-center justify-between gap-1 px-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
              Workspaces
            </span>

            <div className="flex min-w-0 items-center gap-1">
              {/* ua: власне меню вибору критерію сортування воркспейсів */}
              <div ref={workspaceSortRef} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setIsWorkspaceSortOpen((previous) => !previous)
                  }
                  aria-label="Sort workspaces"
                  aria-expanded={isWorkspaceSortOpen}
                  aria-haspopup="true"
                  title="Sort workspaces"
                  className="flex h-7 max-w-[118px] items-center gap-1 rounded-md border border-border/60 bg-background/50 px-2 text-[10px] text-muted-foreground outline-none transition-colors hover:border-border hover:bg-accent/50 hover:text-foreground focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/20"
                >
                  <span className="truncate">
                    {
                      workspaceSortOptions.find(
                        (option) => option.value === workspaceSort,
                      )?.label
                    }
                  </span>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`h-2.5 w-2.5 shrink-0 transition-transform duration-200 ${
                      isWorkspaceSortOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isWorkspaceSortOpen && (
                  <div
                    role="menu"
                    aria-label="Workspace sorting options"
                    className="absolute right-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-xl shadow-black/10"
                  >
                    {workspaceSortOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={workspaceSort === option.value}
                        onClick={() => {
                          setWorkspaceSort(option.value);
                          setIsWorkspaceSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                          workspaceSort === option.value
                            ? 'bg-primary/10 font-medium text-primary'
                            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                        }`}
                      >
                        <span>{option.label}</span>
                        {workspaceSort === option.value && (
                          <span className="ml-2 text-[10px]">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                title="Create workspace"
                aria-label="Create workspace"
              >
                <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
              </button>
            </div>
          </div>

          {isWorkspacesLoading ? (
            <SidebarSkeleton />
          ) : sortedWorkspaces.length > 0 ? (
            sortedWorkspaces.map((workspace) => (
              <WorkspaceNavigation
                key={workspace.id}
                workspace={workspace}
                isOwner={workspace.ownerId === user?.id}
                isExpanded={
                  workspace.id === workspaceId ||
                  Boolean(expandedWorkspaces[workspace.id])
                }
                activeWorkspaceId={workspaceId}
                activeSection={
                  workspace.id === workspaceId ? activeSection : 'documents'
                }
                onToggle={() => toggleWorkspace(workspace.id)}
                onSectionClick={closeMenu}
                onCreateCategory={() => onOpen('createCategory')}
              />
            ))
          ) : (
            <div className="px-3 py-2 text-left text-xs italic text-muted-foreground/50">
              No workspaces found
            </div>
          )}
        </nav>

        {/* User & Settings Footer */}
        <div className="space-y-2 border-t border-border bg-background/20 p-4">
          <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/40 px-2 py-2 shadow-inner">
            <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-xs font-bold text-primary shadow-sm">
              {getInitials(user?.name)}
            </div>

            <div className="flex min-w-0 flex-col overflow-hidden text-left">
              <span className="truncate text-xs font-bold text-foreground">
                {user?.name || 'Loading user...'}
              </span>
              <span className="truncate text-[10px] text-muted-foreground">
                {user?.email || 'email@example.com'}
              </span>
            </div>
          </div>
        </div>

        {/* ua: рухома межа для зміни ширини сайдбару на desktop - для розширення сайдбару */}
        <div
          role="separator"
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-valuemin={220}
          aria-valuemax={480}
          aria-valuenow={Math.round(sidebarWidth)}
          tabIndex={0}
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          onPointerCancel={handleResizeEnd}
          onDoubleClick={handleResizeReset}
          onKeyDown={handleResizeKeyDown}
          className="group absolute right-0 top-0 z-50 hidden h-full w-3 translate-x-1/2 cursor-col-resize touch-none select-none md:block"
        >
          {/* ua: видимий індикатор перетягування по центру */}
          <div className="absolute left-1/2 top-1/2 flex h-12 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-sm transition-all duration-200 group-hover:border-primary/30  group-hover:shadow-md group-focus-visible:border-primary">
            <div className="grid grid-cols-2 gap-[3px]">
              {Array.from({ length: 6 }).map((_, index) => (
                <span
                  key={index}
                  className="h-[3px] w-[3px] rounded-full bg-muted-foreground/60  group-hover:bg-primary"
                />
              ))}
            </div>
          </div>
        </div>
      </aside>

      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
};

// ua: ініціалізація аватару
export const getInitials = (nameString?: string) => {
  if (!nameString) return 'IN';

  const parts = nameString.trim().split(/\s+/);

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return nameString.slice(0, 2).toUpperCase();
};
