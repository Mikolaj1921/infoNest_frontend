// ua: типи для управління учасниками Workspace(members types)

// ua: ролі
export type WorkspaceMemberRole =
  | 'Owner'
  | 'Admin'
  | 'Editor'
  | 'Viewer'
  | 'Guest';

// ua: інформація про юзера Workspace
export interface WorkspaceMemberUser {
  id: string;
  name: string;
  email: string;
}

// ua: учасник Workspace (UserWorkspace)
export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceMemberRole;
  createdAt: string;
  user: WorkspaceMemberUser;
}

// ua: відповідь API зі списком учасників
export interface WorkspaceMembersResponse {
  success: boolean;
  results?: number;
  data: {
    members: WorkspaceMember[];
  };
}

// ua: дані для додавання учасника
export interface AddWorkspaceMemberPayload {
  email: string;
  role: Exclude<WorkspaceMemberRole, 'Owner'>;
}

// ua: дані для зміни ролі учасника
export interface UpdateWorkspaceMemberRolePayload {
  role: Exclude<WorkspaceMemberRole, 'Owner'>;
}

// ua: відповідь API після додавання або зміни ролі
export interface WorkspaceMemberMutationResponse {
  success: boolean;
  data: {
    membership: WorkspaceMember;
  };
}
