import { useEffect, useEffectEvent, useState } from 'react';

export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

/**
 * Runs `request` every time `key` changes. A result is returned only for the key
 * it was requested with, so data of a previous page is never shown for a new one.
 */
export function useRequest<T>(key: string, request: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ id: string; state: RequestState<T> } | null>(null);
  const id = `${key}#${attempt}`;
  const run = useEffectEvent(request);

  useEffect(() => {
    const controller = new AbortController();

    run(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ id, state: { status: 'success', data } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Unknown error';
        setResult({ id, state: { status: 'error', message } });
      });

    return () => controller.abort();
  }, [id]);

  const state: RequestState<T> = result?.id === id ? result.state : { status: 'loading' };

  return { state, retry: () => setAttempt((value) => value + 1) };
}
