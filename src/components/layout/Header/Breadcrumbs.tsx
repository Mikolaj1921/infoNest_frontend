'use client';

// ua: компонент контекстної навігації та динамічного заголовка сторінки
import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';

import { useWorkspaces } from '@/features/workspaces/hooks/useWorkspaces';
import { useDocument } from '@/features/documents/hooks/useDocument';

// ua: skeleton для назв, які ще завантажуються
const BreadcrumbSkeleton = () => (
  <span
    className="inline-block h-4 w-24 animate-pulse rounded bg-muted"
    aria-label="Loading"
  />
);

const Breadcrumbs = () => {
  const pathname = usePathname();
  const params = useParams();

  // ua: отримуємо ID поточного воркспейсу та документа з маршруту
  const workspaceId = String(params.id ?? '');
  const docId = String(params.docId ?? params.docid ?? '');

  // ua: визначаємо тип поточної сторінки
  const isWorkspacesPage = pathname === '/workspaces';
  const isDocumentPage = pathname.includes('/documents/');
  const isSettingsPage = pathname.endsWith('/settings');

  const isWorkspaceRoute =
    pathname.startsWith('/workspaces/') && workspaceId.length > 0;

  // ua: отримуємо список воркспейсів із наявного кешу React Query
  const { data: workspaces, isLoading: isWorkspacesLoading } = useWorkspaces();

  // ua: отримуємо документ; запит виконується лише на сторінці документа
  const { data: documentData, isLoading: isDocumentLoading } = useDocument(
    isDocumentPage ? docId : '',
  );

  // ua: знаходимо поточний воркспейс за його ID
  const workspace = workspaces?.find((item) => item.id === workspaceId);

  const workspaceName = workspace?.name || 'Workspace';
  const documentTitle = documentData?.title || 'Document';

  // ua: визначаємо заголовок вкладки браузера
  const pageTitle = isWorkspacesPage
    ? 'Workspaces'
    : isSettingsPage
      ? 'Workspace Settings'
      : isDocumentPage
        ? documentTitle
        : isWorkspaceRoute
          ? workspaceName
          : 'infoNest';

  // ua: оновлюємо заголовок вкладки після навігації або завантаження даних
  useEffect(() => {
    document.title = `${pageTitle} | infoNest`;
  }, [pageTitle]);

  // ua: не показуємо breadcrumbs на сторінках поза workspaces
  if (!isWorkspacesPage && !isWorkspaceRoute) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 pl-12 md:pl-0">
      <ol className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        {/* ua: перехід до списку воркспейсів */}
        <li className="shrink-0">
          {isWorkspacesPage ? (
            <span aria-current="page" className="font-medium text-foreground">
              Workspaces
            </span>
          ) : (
            <Link
              href="/workspaces"
              className="transition-colors hover:text-foreground"
            >
              Workspaces
            </Link>
          )}
        </li>

        {/* ua: розділ воркспейсу та його вкладені сторінки */}
        {isWorkspaceRoute && (
          <>
            <li aria-hidden="true" className="shrink-0 text-border">
              /
            </li>

            <li className="min-w-0 max-w-48 truncate">
              {isWorkspacesLoading ? (
                <BreadcrumbSkeleton />
              ) : isDocumentPage || isSettingsPage ? (
                <Link
                  href={`/workspaces/${workspaceId}?tab=documents`}
                  className="block truncate transition-colors hover:text-foreground"
                  title={workspaceName}
                >
                  {workspaceName}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="block truncate font-medium text-foreground"
                  title={workspaceName}
                >
                  {workspaceName}
                </span>
              )}
            </li>
          </>
        )}

        {/* ua: назва документа або налаштування воркспейсу */}
        {(isDocumentPage || isSettingsPage) && (
          <>
            <li aria-hidden="true" className="shrink-0 text-border">
              /
            </li>

            <li className="min-w-0 max-w-48 truncate">
              {isSettingsPage ? (
                <span
                  aria-current="page"
                  className="block truncate font-medium text-foreground"
                >
                  Settings
                </span>
              ) : isDocumentLoading ? (
                <BreadcrumbSkeleton />
              ) : (
                <span
                  aria-current="page"
                  className="block truncate font-medium text-foreground"
                  title={documentTitle}
                >
                  {documentTitle}
                </span>
              )}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
