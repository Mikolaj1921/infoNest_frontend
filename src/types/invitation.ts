import type { WorkspaceMemberRole } from '@/types/member';

// ua: статус запрошення до Workspace
export type WorkspaceInvitationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'EXPIRED'
  | 'CANCELLED';

// ua: інформація про Workspace у запрошенні
export interface InvitationWorkspace {
  id: string;
  name: string;
}

// ua: інформація про користувача, який надіслав запрошення
export interface InvitationSender {
  id?: string;
  name: string;
  email?: string;
}

// ua: запрошення до Workspace
export interface WorkspaceInvitation {
  id: string;
  workspaceId?: string;
  email: string;
  role: Exclude<WorkspaceMemberRole, 'Owner'>;
  status: WorkspaceInvitationStatus;
  expiresAt: string;
  createdAt: string;
  updatedAt?: string;
  workspace?: InvitationWorkspace;
  invitedBy?: InvitationSender;
}

// ua: дані для створення запрошення
export interface CreateWorkspaceInvitationPayload {
  email: string;
  role: Exclude<WorkspaceMemberRole, 'Owner'>;
}

// ua: відповідь API зі створеним запрошенням
export interface CreateWorkspaceInvitationResponse {
  success: boolean;
  message?: string;
  data: {
    invitation: WorkspaceInvitation & {
      invitationUrl: string;
      emailSent: boolean;
    };
  };
}

// ua: відповідь API зі списком запрошень
export interface WorkspaceInvitationsResponse {
  success: boolean;
  results?: number;
  data: {
    invitations: WorkspaceInvitation[];
  };
}

// ua: відповідь API з інформацією про одне запрошення
export interface WorkspaceInvitationResponse {
  success: boolean;
  message?: string;
  data: {
    invitation: WorkspaceInvitation;
  };
}

// ua: відповідь API після прийняття запрошення
export interface AcceptWorkspaceInvitationResponse {
  success: boolean;
  message?: string;
  data: {
    membership: {
      id: string;
      userId: string;
      workspaceId: string;
      role: WorkspaceMemberRole;
      createdAt: string;
    };
  };
}
