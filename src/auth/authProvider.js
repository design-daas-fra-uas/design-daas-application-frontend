// What the app knows about "who is logged in": the one place views and the API client go to
// for the session. Today it is backed by the local token manager (password login against our
// own auth service, tokens in localStorage); an OIDC/Keycloak provider with the same functions
// can replace it with setAuthProvider, without changing any caller.
//
// A provider is an object with:
//   getAccessToken()            Authorization header value ("Bearer <token>") or null
//   getRole()                   'user' | 'admin' | null
//   login(session)              stores a freshly issued session
//   logout(redirectTo)          ends the session (server side too) and leaves the app
//   clearSession()              forgets the session locally
//   refresh()                   resolves to a new Authorization header value
//   isSessionInvalid(error)     true when a refresh error means "log in again"
//   subscribe(listener)         called on login/logout (also from other tabs); returns unsubscribe
//   startBackgroundRefresh()    keeps the session alive; returns a cleanup function
import * as tokenManager from './tokenManager';

export const localAuthProvider = {
  getAccessToken: tokenManager.getAccessToken,
  getRole: tokenManager.getRole,
  login: tokenManager.setSession,
  logout: tokenManager.logout,
  clearSession: tokenManager.clearSession,
  refresh: tokenManager.refreshSession,
  isSessionInvalid: tokenManager.isSessionInvalid,
  subscribe: tokenManager.subscribeToSession,
  startBackgroundRefresh: tokenManager.scheduleTokenRefresh,
};

let provider = localAuthProvider;

// For another login mechanism, and for tests.
export const setAuthProvider = (next) => {
  provider = next;
};

export const getAccessToken = () => provider.getAccessToken();
export const getRole = () => provider.getRole();
export const login = (session) => provider.login(session);
export const logout = (redirectTo) => provider.logout(redirectTo);
export const clearSession = () => provider.clearSession();
export const refreshSession = () => provider.refresh();
export const isSessionInvalid = (error) => provider.isSessionInvalid(error);
export const subscribeToSession = (listener) => provider.subscribe(listener);
export const startBackgroundRefresh = () => provider.startBackgroundRefresh();
