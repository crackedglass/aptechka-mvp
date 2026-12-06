import { useEffect, useRef, useState } from "react";
import { ApiError, type Request } from "../api/tracking-api";

type Read<T> = { path: string; data?: T; error?: string };

export function useTrackingRead<T>(
  request: Request,
  path: string | null,
  poll = true,
) {
  const [result, setResult] = useState<Read<T>>();
  const reload = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    if (!path) return;
    let active: AbortController | undefined;

    async function load(activePath: string, force = false) {
      if (active && !force) return;
      active?.abort();
      active = new AbortController();
      const { signal } = active;
      try {
        const data = await request<T>(activePath, "GET", undefined, signal);
        if (!signal.aborted) setResult({ path: activePath, data });
      } catch (failure) {
        if (signal.aborted) return;
        const accessLost =
          failure instanceof ApiError &&
          [401, 403, 404].includes(failure.status);
        setResult((previous) => ({
          path: activePath,
          data:
            previous?.path === activePath && !accessLost && !force
              ? previous.data
              : undefined,
          error:
            failure instanceof Error
              ? failure.message
              : "Не удалось загрузить данные",
        }));
      } finally {
        if (!signal.aborted) active = undefined;
      }
    }

    const refresh = () => void load(path);
    reload.current = () => load(path, true);
    refresh();
    const timer = poll ? window.setInterval(refresh, 8_000) : undefined;
    if (poll) {
      window.addEventListener("focus", refresh);
      window.addEventListener("online", refresh);
    }
    return () => {
      active?.abort();
      reload.current = async () => {};
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [request, path, poll]);

  const current = result?.path === path ? result : undefined;
  return {
    data: current?.data,
    latestData: result?.data,
    error: current?.error,
    refresh: () => reload.current(),
    retry: () => {
      setResult((previous) => previous && { ...previous, error: undefined });
      void reload.current();
    },
  };
}
