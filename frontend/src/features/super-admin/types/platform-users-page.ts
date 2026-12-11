export type PlatformUsersTab = "users" | "roles" | "invitations";

export type UsersFilterOption = {
  value: string;
  label: string;
};

export type UsersPageFilters = {
  role_options: UsersFilterOption[];
  status_options: UsersFilterOption[];
};

export type UsersPageUserRow = {
  user_id: string | null;
  invitation_id: string | null;
  full_name: string;
  email: string;
  initials: string;
  role_code: string;
  role_label: string;
  mfa_label: string;
  mfa_tone: "enabled" | "pending" | "off";
  last_active_display: string;
  status_label: string;
  status_tone: "active" | "invited" | "deactivated";
};

export type UsersPageRoleRow = {
  role_code: string;
  role_label: string;
  description: string;
  user_count: number;
  detail_href: string;
};

export type UsersPageInvitationRow = {
  invitation_id: string;
  full_name: string;
  email: string;
  role_code: string;
  role_label: string;
  expires_display: string;
  status_label: string;
  sent_display: string;
};

export type UsersPage = {
  tab: PlatformUsersTab;
  users_count: number;
  roles_count: number;
  invitations_count: number;
  filters: UsersPageFilters;
  user_rows: UsersPageUserRow[];
  role_rows: UsersPageRoleRow[];
  invitation_rows: UsersPageInvitationRow[];
  total: number;
  limit: number;
  offset: number;
  can_invite: boolean;
  can_manage_roles: boolean;
};

export type RolePermissionCell = {
  action: "view" | "create" | "edit" | "delete" | "approve";
  allowed: boolean;
};

export type RolePermissionArea = {
  area_key: string;
  area_label: string;
  cells: RolePermissionCell[];
};

export type PlatformRoleDetailPage = {
  role_code: string;
  role_label: string;
  user_count: number;
  info_banner: string;
  areas: RolePermissionArea[];
  can_save: boolean;
  can_duplicate: boolean;
};

export type PlatformUserInviteForm = {
  role_options: UsersFilterOption[];
  access_expiry_options: UsersFilterOption[];
  invitation_expire_hours: number;
};

export type PlatformUserInvitePayload = {
  email: string;
  full_name: string;
  platform_role_code: string;
  access_expires_option: string;
  personal_message: string;
};

export type PlatformUserInviteResult = {
  invitation_id: string;
  email: string;
  message: string;
};