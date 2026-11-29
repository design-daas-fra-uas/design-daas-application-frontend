// Shapes of what the Java backend (users, groups, login) sends and expects; they follow its
// DTO records in `user/dto` and `auth/dto`. `snake_case` names are the OAuth ones.

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  groups: number[];
  enabled: boolean;
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface UserGroup {
  id: number;
  name: string;
  description: string;
  /** Only in requests: the complete list of members; omitted in answers. */
  userIds?: number[];
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  /** Admins only. */
  groups?: number[];
}

export interface CreateAdminRequest {
  name: string;
  email: string;
  password: string;
}

/** Every field is optional: what is missing stays unchanged. */
export interface PatchUserRequest {
  name?: string;
  email?: string;
  password?: string;
  groups?: number[];
}

export interface ValidateEmailRequest {
  email: string;
  registration_code: string;
}

export interface SessionInfo {
  user_id: number;
  name: string;
  role: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  refresh_token: string;
  scope: string;
  expires_in: number;
}

/** Options of a read: abort the request when the page is left. */
export interface ReadOptions {
  signal?: AbortSignal;
}

/** What the code reads from a failed request: an axios error, or anything shaped like one. */
export interface RequestFailure {
  message?: string;
  config?: { url?: string; data?: unknown };
  response?: { status?: number; data?: any };
}

/** The answer of the DaaS backend: the result sits in the body, next to its own code. */
export interface DaasResponseBody {
  response_code?: number;
  response_url?: string;
  sys_log?: string;
  [key: string]: unknown;
}
