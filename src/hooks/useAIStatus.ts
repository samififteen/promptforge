import { useCallback, useEffect, useState } from 'react';
import { getAIStatus } from '@/services/aiService';
import type { AIStatus } from '@/types';

export function useAIStatus() {
  const [status, setStatus] = useState<AIStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (force = true) => {
    setLoading(true);
    try {
      const next = await getAIStatus(force);
      setStatus(next);
      return next;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getAIStatus(false).then((next) => {
      if (!active) return;
      setStatus(next);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { status, loading, refresh };
}
