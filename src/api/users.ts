import apiClient, { publicClient } from './http/client';
import type { CreateUserRequest, PatchUserRequest, ReadOptions, User, ValidateEmailRequest } from './types';

export const getUsers = ({ signal }: ReadOptions = {}) => apiClient.get<User[]>('/users', { signal });

export const getUser = (id: number | string, { signal }: ReadOptions = {}) =>
  apiClient.get<User>(`/user/${id}`, { signal });

export const createUser = (payload: CreateUserRequest) => apiClient.post<User>('/user', payload);

export const updateUser = (id: number | string, payload: PatchUserRequest) =>
  apiClient.patch<User>(`/user/${id}`, payload);

export const enableUser = (id: number | string) => apiClient.patch<User>(`/user/${id}/enable`);

export const disableUser = (id: number | string) => apiClient.patch<User>(`/user/${id}/disable`);

export const deleteUser = (id: number | string) => apiClient.delete<void>(`/user/${id}`);

export const validateEmail = (payload: ValidateEmailRequest) =>
  publicClient.post<void>('/user/validate_email', payload);

// Always answers 202, whether or not the address has a pending registration.
export const resendRegistrationCode = (email: string) => publicClient.post<void>('/user/resend_code', { email });

// Sends the user's request for a new application to the admins. The backend
// expects the language as an ISO 639-2 code.
const REQUEST_LANGUAGES: Record<string, string> = { de: 'deu', en: 'eng' };
export const requestApplication = (message: string, language: string) =>
  apiClient.post<void>(
    `/user/request-application/${encodeURIComponent(message)}/${REQUEST_LANGUAGES[language] || 'eng'}`,
    {},
  );
