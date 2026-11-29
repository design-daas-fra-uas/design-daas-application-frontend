import apiClient from './client';
import type { SessionInfo } from '../types';

// Current user's id and name; resolves to the response body.
export const getSession = () => apiClient.get<SessionInfo>('/oauth2/user/session');
