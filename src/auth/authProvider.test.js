import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  getAccessToken,
  getRole,
  localAuthProvider,
  login,
  logout,
  setAuthProvider,
  subscribeToSession,
} from './authProvider';

afterEach(() => {
  setAuthProvider(localAuthProvider);
  localStorage.clear();
});

describe('authProvider', () => {
  it('uses the local token manager by default', () => {
    login({ tokenType: 'Bearer', accessToken: 'abc', refreshToken: 'r', role: 'admin' });
    expect(getAccessToken()).toBe('Bearer abc');
    expect(getRole()).toBe('admin');
  });

  it('sends every call to a replacement provider', () => {
    const other = { ...localAuthProvider, getAccessToken: vi.fn(() => 'Bearer oidc'), getRole: vi.fn(() => 'user') };
    setAuthProvider(other);
    expect(getAccessToken()).toBe('Bearer oidc');
    expect(getRole()).toBe('user');
    expect(localStorage.getItem('userToken')).toBeNull();
  });

  it('passes logout and subscriptions on', () => {
    const unsubscribe = vi.fn();
    const other = { ...localAuthProvider, logout: vi.fn(), subscribe: vi.fn(() => unsubscribe) };
    setAuthProvider(other);
    logout('/bye');
    expect(other.logout).toHaveBeenCalledWith('/bye');
    expect(subscribeToSession(() => {})).toBe(unsubscribe);
  });
});
