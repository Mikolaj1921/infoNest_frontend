'use client';

// ua: базовий(основний) хедер для сторінки дашборд - цілого проекту

// ua: Імпорти логіки, навігації та Zustand-стору
import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthActions, useAuthUser } from '@/store/useAuthStore';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage } from '@/utils/api-error';
import Breadcrumbs from './Breadcrumbs';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faUserPlus,
  faChevronDown,
  faUser,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';

import CommandPalette from '@/features/search/components/CommandPalette';
import { useSearchShortcut } from '@/features/search/hooks/useSearchShortcut';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';

import type {
  SearchWorkspace,
  SearchDocument,
  SearchContentMatch,
  SearchCategory,
  SearchTaskCategory,
  SearchTask,
  SearchFile,
} from '@/types/search';

// ua: базовий хедер для сторінки Dashboard
export const DashboardHeader = () => {
  const router = useRouter();
  const user = useAuthUser(); // ua: дані юзера з стору
  const { clearAuth } = useAuthActions(); // ua: екшен для очищення стору

  // ua: стан для відкриття випадаючого меню профілю
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // ua: стан для відкриття глобального пошуку
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // ua: реф для відстеження кліків поза межами випадаючого меню
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ua: підключення глобальних клавіатурних комбінацій пошуку
  useSearchShortcut(isSearchOpen, setIsSearchOpen);

  // ua: відкриття глобального пошуку за подією із Sidebar
  useEffect(() => {
    const handleOpenGlobalSearch = () => {
      setIsSearchOpen(true);
    };

    window.addEventListener(
      'infonest:open-global-search',
      handleOpenGlobalSearch,
    );

    return () => {
      window.removeEventListener(
        'infonest:open-global-search',
        handleOpenGlobalSearch,
      );
    };
  }, []);

  // ua: ініціалізація аватару
  const getInitials = (nameString?: string) => {
    if (!nameString) return 'IN';
    const parts = nameString.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return nameString.slice(0, 2).toUpperCase();
  };

  // ua: мутація для безпечного виходу з системи (logout)
  const { mutate: handleLogout, isPending: isLoggingOut } = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearAuth();
      toast.success('Logged out successfully');
      window.location.href = '/login';
    },
    onError: (error) => {
      const message = getApiErrorMessage(error);
      toast.error(message);
    },
  });

  // ua: обробник кліків поза межами випадаючого меню для його закриття
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // ua: якщо меню відкрите і клік відбувся по контейнеру dropdownRef
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    // ua: вішаємо прослуховування події на весь документ браузера
    document.addEventListener('mousedown', handleClickOutside);

    // ua: видалення щоб не було витоку пам'яті
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // ua: перехід до вибраного робочого простору
  const handleSelectWorkspace = (workspace: SearchWorkspace) => {
    router.push(`/workspaces/${workspace.id}`);
  };

  // ua: перехід до вибраного документа
  const handleSelectDocument = (document: SearchDocument) => {
    router.push(
      `/workspaces/${document.category.workspaceId}/documents/${document.id}`,
    );
  };

  // ua: перехід до конкретного збігу в тексті документа
  const handleSelectContentMatch = (
    contentMatch: SearchContentMatch,
    query: string,
  ) => {
    router.push(
      `/workspaces/${contentMatch.document.category.workspaceId}/documents/${contentMatch.document.id}?search=${encodeURIComponent(query)}`,
    );
  };

  // ua: перехід до Workspace з відкритою вкладкою документів
  const handleSelectCategory = (category: SearchCategory) => {
    router.push(`/workspaces/${category.workspaceId}?tab=documents`);
  };

  // ua: перехід до Workspace з відкритою вкладкою Kanban
  const handleSelectTaskCategory = (category: SearchTaskCategory) => {
    router.push(`/workspaces/${category.workspaceId}?tab=kanban`);
  };

  // ua: перехід до Workspace з відкритою вкладкою Kanban
  const handleSelectTask = (task: SearchTask) => {
    router.push(`/workspaces/${task.column.workspaceId}?tab=kanban`);
  };

  // ua: перехід до документа, до якого прикріплений файл
  const handleSelectFile = (file: SearchFile) => {
    router.push(
      `/workspaces/${file.document.category.workspaceId}/documents/${file.documentId}`,
    );
  };

  return (
    <>
      <header className="relative z-30 flex h-14 items-center justify-between border-b border-border bg-background/50 px-6 backdrop-blur-md">
        <Breadcrumbs />

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Open global search"
            className="hidden cursor-pointer items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent sm:flex"
          >
            <FontAwesomeIcon icon={faSearch} />
            <span>Search...</span>
            <kbd className="ml-2 rounded border border-border bg-background px-1.5 py-0.5 text-[10px]">
              Ctrl K
            </kbd>
          </button>

          {/* ua: Центр сповіщень із лічильником непрочитаних повідомлень */}
          <NotificationBell />

          <button className="hidden cursor-pointer rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition-all hover:opacity-90 md:flex">
            <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
            Invite
          </button>

          {/* ua: Меню користувача (Dropdown) */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              disabled={isLoggingOut}
              className="flex cursor-pointer select-none items-center gap-1.5 rounded-lg p-1 text-left transition-colors hover:bg-accent/10 disabled:opacity-50"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-[10px] font-bold text-primary shadow-sm">
                {getInitials(user?.name)}
              </div>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`h-2.5 w-2.5 text-muted-foreground transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {/* ua: Контент випадаючого списку профілю */}
            {isDropdownOpen && (
              <>
                <div
                  onClick={() => setIsDropdownOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div className="absolute right-0 z-50 mt-2 w-48 animate-in fade-in slide-in-from-top-2 rounded-xl border border-border bg-card p-1.5 text-left shadow-2xl shadow-black/80 duration-150">
                  <div className="mb-1 border-b border-border/50 px-2.5 py-2">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {user?.name || 'User'}
                    </p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {user?.email || 'email@example.com'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      router.push('/profile');
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <FontAwesomeIcon icon={faUser} className="h-3.5 w-3.5" />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      handleLogout();
                    }}
                    disabled={isLoggingOut}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                  >
                    <FontAwesomeIcon
                      icon={faRightFromBracket}
                      className="h-3.5 w-3.5"
                    />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ua: глобальна палітра пошуку */}
      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectWorkspace={handleSelectWorkspace}
        onSelectDocument={handleSelectDocument}
        onSelectContentMatch={handleSelectContentMatch}
        onSelectCategory={handleSelectCategory}
        onSelectTaskCategory={handleSelectTaskCategory}
        onSelectTask={handleSelectTask}
        onSelectFile={handleSelectFile}
      />
    </>
  );
};
