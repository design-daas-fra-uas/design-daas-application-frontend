import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { isPermissionDenied } from '../api/http/denied';
import { queryClient } from '../data/queryClient';
import { createLogger } from '../utils/logger';
const log = createLogger('useResource');

// Loads a resource and tracks its status:
// 'loading' | 'loaded' | 'error' | 'not-found' | 'denied' (no permission, the
// request error is kept as `error`).
// A loader result of null/undefined, or an HTTP 404, means 'not-found'.
// Stale responses (older request, changed deps, unmount) are ignored and their
// HTTP request is aborted: the loader receives `{ signal }`.
// `reload({ silent: true })` refetches without switching back to 'loading'.
// `reload` never throws; it resolves to true on success and false otherwise.
// TanStack Query does the fetching; the status names are this app's.
export default function useResource(loader, deps = []) {
  // One query per use of the hook: pages do not share or keep each other's data.
  const queryId = useId();
  // The loader is usually an inline closure over `deps`; keeping the latest one
  // in a ref lets the query function stay the same while calling the current loader.
  const loaderRef = useRef(loader);
  useLayoutEffect(() => {
    loaderRef.current = loader;
  });
  const [reloading, setReloading] = useState(false);

  const query = useQuery(
    {
      queryKey: ['resource', queryId, ...deps],
      queryFn: async ({ signal }) => {
        try {
          return (await loaderRef.current({ signal })) ?? null;
        } catch (error) {
          log.error('reload', error);
          throw error;
        }
      },
    },
    queryClient,
  );
  const { refetch } = query;

  const reload = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setReloading(true);
      }
      try {
        const result = await refetch();
        return !result.isError && result.data != null;
      } finally {
        setReloading(false);
      }
    },
    [refetch],
  );

  const { error } = query;
  const notFound = query.isError && error?.response?.status === 404;
  const denied = query.isError && !notFound && isPermissionDenied(error);

  let status = 'loaded';
  if (query.isPending || reloading) {
    status = 'loading';
  } else if (notFound) {
    status = 'not-found';
  } else if (query.isError) {
    status = denied ? 'denied' : 'error';
  } else if (query.data == null) {
    status = 'not-found';
  }

  return {
    data: notFound ? null : (query.data ?? null),
    status,
    error: denied ? error : undefined,
    reload,
  };
}
