import type { AxiosResponse } from 'axios';

import { daasClient, isDaasSuccess } from './http/client';
import type { DaasResponseBody } from './types';

// The DaaS backend answered, but with an error code in the body.
export class DaasRequestError extends Error {
  response?: AxiosResponse<DaasResponseBody>;

  constructor(path: string, response?: AxiosResponse<DaasResponseBody>) {
    super(`${path} failed with response code ${response?.data?.response_code}`);
    this.name = 'DaasRequestError';
    this.response = response;
  }
}

// POSTs to a phase endpoint and resolves to the viewer URL it returns.
const requestViewer = (path: string, body: Record<string, unknown>) =>
  daasClient.post<DaasResponseBody>(path, body).then((response) => {
    if (!isDaasSuccess(response)) {
      throw new DaasRequestError(path, response);
    }
    return response.data.response_url as string;
  });

export const startEnvironment = (id: string, name: string) =>
  requestViewer('/phases/environment_start', { id, name, connect: 'on' });

export const runEnvironment = (id: string, env: string) =>
  requestViewer('/phases/environment_run', { id, env, connect: 'on' });

export const startBaseImage = (id: string) => requestViewer('/phases/baseimage_start', { id, connect: 'on' });

export const connectInstance = (id: string, envId: string) =>
  requestViewer('/viewer/connect', { id, id_env: envId, contype: 'instvnc' });

// New base image (or clone) built from an application and started right away.
export const createBaseImageFromApp = (appId: string) =>
  requestViewer('/phases/baseimage_create_from_app', {
    id: appId + Date.now(),
    appid: appId,
    env: `${appId}env`,
    name: `${appId}name`,
    run: 'on',
  });

export const cloneBaseImageFromApp = (appId: string) =>
  requestViewer('/phases/baseimage_clone_from_app', {
    id: '',
    appid: appId,
    newid: `${appId}new${Date.now()}`,
    env: `${appId}env`,
    name: `${appId}name`,
    run: 'on',
  });

// Runs `first`; if the backend rejects it with an error code, runs `fallback`.
export const withFallback = <T>(first: () => Promise<T>, fallback: () => Promise<T>) =>
  first().catch((error) => {
    if (error instanceof DaasRequestError) {
      return fallback();
    }
    throw error;
  });

// JSON parameters of the cfg_* endpoints (JSON.stringify escapes quotes in user input).
interface Step {
  cmd: string;
  args: string;
}

export const tasklistParam = ({ type, cmd, args }: Step & { type: string }) => JSON.stringify([{ type, cmd, args }]);

export const applistParam = ({ name, cmd, args }: Step & { name: string }) => JSON.stringify([{ name, cmd, args }]);

export const targetParam = ({ name, cmd, args }: Step & { name: string }) => JSON.stringify({ name, cmd, args });
