import apiClient from './http/client';
import type { Admin, CreateAdminRequest, ReadOptions } from './types';

export const getAdmins = ({ signal }: ReadOptions = {}) => apiClient.get<Admin[]>('/admins', { signal });

export const getAdmin = (id: number | string, { signal }: ReadOptions = {}) =>
  apiClient.get<Admin>(`/admin/${id}`, { signal });

export const createAdmin = (payload: CreateAdminRequest) => apiClient.post<Admin>('/admin', payload);

export const deleteAdmin = (id: number | string) => apiClient.delete<void>(`/admin/${id}`);
