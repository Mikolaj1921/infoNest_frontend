// ua: Типи та інтерфейси для роботи з Workspace

export enum WorkspaceVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  visibility: WorkspaceVisibility;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    categories: number;
  };
}

export interface WorkspacePagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

export interface WorkspacesResponse {
  success: boolean;
  data: {
    workspaces: Workspace[];
    pagination: WorkspacePagination;
  };
}

export interface SingleWorkspaceResponse {
  success: boolean;
  data: {
    workspace: Workspace;
  };
}

export interface CreateWorkspaceDTO {
  name: string;
  visibility?: WorkspaceVisibility;
}

export interface UpdateWorkspaceDTO {
  name?: string;
  visibility?: WorkspaceVisibility;
}
