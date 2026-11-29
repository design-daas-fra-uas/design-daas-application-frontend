import apiClient from './http/client';
import type { ReadOptions, UserGroup } from './types';

export const getUserGroups = ({ signal }: ReadOptions = {}) => apiClient.get<UserGroup[]>('/user_groups', { signal });

export const createUserGroup = (payload: Partial<UserGroup>) => apiClient.post<UserGroup>('/user_group', payload);

export const updateUserGroup = (id: number | string, payload: Partial<UserGroup>) =>
  apiClient.patch<UserGroup>(`/user_group/${id}`, payload);

export const deleteUserGroup = (id: number | string) => apiClient.delete<void>(`/user_group/${id}`);
