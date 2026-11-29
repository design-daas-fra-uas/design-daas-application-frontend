import { QueryClient } from '@tanstack/react-query';

// The one query client of the app. Hooks hand it to TanStack Query explicitly, so no provider
// is needed (and tests can render a page on its own).
//
// Nothing is cached after a page is left (gcTime 0) and nothing refetches behind the user's
// back: a page loads its data when it opens and again when it asks for a reload, as before.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      gcTime: 0,
      staleTime: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});
