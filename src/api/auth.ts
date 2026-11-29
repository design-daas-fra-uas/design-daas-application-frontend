import axios from 'axios';

import { AUTH_API_URL, OAUTH_CLIENT_ID } from '../constants/constants';
import './http/requestId';
import type { Role, TokenResponse } from './types';

// Unauthenticated calls used before a session exists (login/token refresh).
// These intentionally bypass the shared `client.js` instance.
const TOKEN_URL = `${AUTH_API_URL}/oauth2/user/token`;

const LOGOUT_URL = `${AUTH_API_URL}/oauth2/user/logout`;

const toFormBody = (fields: Record<string, string>) =>
  Object.entries(fields)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

const postToken = (fields: Record<string, string>) =>
  axios.post<TokenResponse>(TOKEN_URL, toFormBody({ ...fields, client_id: OAUTH_CLIENT_ID }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

export const loginWithPassword = ({ username, password, role }: { username: string; password: string; role: Role }) =>
  postToken({ grant_type: 'password', username, password, scope: role });

export const refreshAccessToken = ({ refreshToken }: { refreshToken: string }) =>
  postToken({ grant_type: 'refresh_token', refresh_token: refreshToken });

export const logoutRequest = ({ accessToken, refreshToken }: { accessToken: string | null; refreshToken: string }) =>
  axios.post(LOGOUT_URL, toFormBody(refreshToken ? { refresh_token: refreshToken } : {}), {
    headers: {
      Authorization: accessToken ?? '',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
