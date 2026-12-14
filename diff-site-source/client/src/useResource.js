import { useEffect, useState } from 'react';
import { request } from './api';

export function useResource(path, token) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    request(path, { token, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, error: error.message });
      });
    return () => controller.abort();
  }, [path, token]);

  return result?.path === path ? result : null;
}
