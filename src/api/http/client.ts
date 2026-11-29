import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';

import { AUTH_API_URL, DAAS_API_URL } from '../../constants/constants';
import { clearSession, getAccessToken, isSessionInvalid, refreshSession } from '../../auth/authProvider';
import type { RequestFailure } from '../types';
import { withRequestId } from './requestId';

// The clients of the Java backend answer with the response body, not the axios response
// (their response interceptor unwraps it), so they are typed that way.
export interface DataClient {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
}

const unwrapData = <T>(response: AxiosResponse<T>): T => response.data;

// A request that was already retried once after a refresh.
type RetriedConfig = AxiosRequestConfig & { _retried?: boolean };

// Adds the current access token to every request and, on a 401, refreshes the
// session once and retries the original request. With `unwrap`, responses
// resolve to `response.data` (the retried request is already unwrapped).
const authorize = (client: AxiosInstance, { unwrap = false } = {}): AxiosInstance => {
  client.interceptors.request.use((config) => {
    if (!config.headers.has('Authorization')) {
      config.headers.set('Authorization', getAccessToken() ?? '');
    }
    return config;
  });

  client.interceptors.response.use(unwrap ? unwrapData : undefined, async (error) => {
    const original: RetriedConfig | undefined = error.config;
    if (error.response?.status !== 401 || !original || original._retried) {
      return Promise.reject(error);
    }
    original._retried = true;
    try {
      const token = await refreshSession();
      original.headers = { ...original.headers, Authorization: token };
      return client(original);
    } catch (refreshError) {
      if (isSessionInvalid(refreshError as RequestFailure)) {
        clearSession();
      }
      return Promise.reject(error);
    }
  });

  return client;
};

// Java backend (users, groups, desktops). Responses resolve to `response.data`.
const apiClient = authorize(withRequestId(axios.create({ baseURL: AUTH_API_URL })), {
  unwrap: true,
}) as unknown as DataClient;

// Java backend without auth headers or the refresh flow (e.g. email validation).
const publicAxios = withRequestId(axios.create({ baseURL: AUTH_API_URL }));
publicAxios.interceptors.response.use(unwrapData);
export const publicClient = publicAxios as unknown as DataClient;

// Python DaaS backend (VMs, containers, viewer, monitoring). It expects
// multipart form bodies and wraps results in `{ response_code, response_data }`,
// so the full axios response is returned; use `isDaasSuccess` to check it.
// Errors come back as JSON (with the reason in `sys_log`) only when the
// request asks for exactly `application/json`, otherwise as an HTML page.
export const daasClient = authorize(
  withRequestId(
    axios.create({
      baseURL: DAAS_API_URL,
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' },
    }),
  ),
);

export const isDaasSuccess = (response?: Pick<AxiosResponse, 'status' | 'data'>) =>
  response?.status === 200 && response?.data?.response_code === 200;

export default apiClient;
