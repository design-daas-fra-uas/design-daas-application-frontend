import { act, renderHook, waitFor } from '@testing-library/react';

import useResource from './useResource';

const failure = (status) => Object.assign(new Error(`HTTP ${status}`), { response: { status } });

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('useResource', () => {
  it('is loading first, then loaded with the data', async () => {
    const { result } = renderHook(() => useResource(() => Promise.resolve({ id: 1 })));
    expect(result.current.status).toBe('loading');
    expect(result.current.data).toBeNull();
    await waitFor(() => expect(result.current.status).toBe('loaded'));
    expect(result.current.data).toEqual({ id: 1 });
  });

  it('treats an empty answer and a 404 as not found', async () => {
    const { result: emptyResult } = renderHook(() => useResource(() => Promise.resolve(null)));
    await waitFor(() => expect(emptyResult.current.status).toBe('not-found'));

    const { result: missingResult } = renderHook(() => useResource(() => Promise.reject(failure(404))));
    await waitFor(() => expect(missingResult.current.status).toBe('not-found'));
    expect(missingResult.current.data).toBeNull();
  });

  it('reports a denied request with its error, and any other failure as error', async () => {
    const { result: deniedResult } = renderHook(() => useResource(() => Promise.reject(failure(403))));
    await waitFor(() => expect(deniedResult.current.status).toBe('denied'));
    expect(deniedResult.current.error.response.status).toBe(403);

    const { result: brokenResult } = renderHook(() => useResource(() => Promise.reject(failure(500))));
    await waitFor(() => expect(brokenResult.current.status).toBe('error'));
    expect(brokenResult.current.error).toBeUndefined();
  });

  it('keeps the old data when a reload fails', async () => {
    const loader = vi.fn().mockResolvedValueOnce('first').mockRejectedValueOnce(failure(500));
    const { result } = renderHook(() => useResource(loader));
    await waitFor(() => expect(result.current.status).toBe('loaded'));

    let ok;
    await act(async () => {
      ok = await result.current.reload({ silent: true });
    });
    expect(ok).toBe(false);
    expect(result.current.status).toBe('error');
    expect(result.current.data).toBe('first');
  });

  it('shows loading during a normal reload but not during a silent one', async () => {
    const second = deferred();
    const third = deferred();
    const loader = vi
      .fn()
      .mockResolvedValueOnce('a')
      .mockReturnValueOnce(second.promise)
      .mockReturnValueOnce(third.promise);
    const { result } = renderHook(() => useResource(loader));
    await waitFor(() => expect(result.current.status).toBe('loaded'));

    let loud;
    act(() => {
      loud = result.current.reload();
    });
    await waitFor(() => expect(result.current.status).toBe('loading'));
    expect(result.current.data).toBe('a');
    await act(async () => {
      second.resolve('b');
      await loud;
    });
    expect(result.current.status).toBe('loaded');
    expect(result.current.data).toBe('b');

    let quiet;
    act(() => {
      quiet = result.current.reload({ silent: true });
    });
    expect(result.current.status).toBe('loaded');
    await act(async () => {
      third.resolve('c');
      await quiet;
    });
    expect(result.current.data).toBe('c');
  });

  it('drops the old data at once when the inputs change', async () => {
    const loader = vi.fn((id) => Promise.resolve(`item ${id}`));
    const { result, rerender } = renderHook(({ id }) => useResource(() => loader(id), [id]), {
      initialProps: { id: 1 },
    });
    await waitFor(() => expect(result.current.data).toBe('item 1'));

    rerender({ id: 2 });
    expect(result.current.status).toBe('loading');
    expect(result.current.data).toBeNull();
    await waitFor(() => expect(result.current.data).toBe('item 2'));
  });

  it('hands the loader an abort signal that fires when the page is left', async () => {
    let seen;
    const never = deferred();
    const { unmount } = renderHook(() =>
      useResource(({ signal }) => {
        seen = signal;
        return never.promise;
      }),
    );
    await waitFor(() => expect(seen).toBeDefined());
    expect(seen.aborted).toBe(false);
    unmount();
    await waitFor(() => expect(seen.aborted).toBe(true));
  });
});
