import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

const UNAVAILABLE_MESSAGE = 'The AI advisor service is not available on this server yet.';

export function useAI() {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInsight = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/ai/insights');
      const data = res.data?.data?.insight || res.data?.data || null;
      setInsight(data);
      return data;
    } catch (err) {
      setError(getErrorMessage(err, UNAVAILABLE_MESSAGE));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const generateInsight = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/ai/insights');
      const data = res.data?.data?.insight || res.data?.data || null;
      setInsight(data);
      return data;
    } catch (err) {
      setError(getErrorMessage(err, UNAVAILABLE_MESSAGE));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { insight, loading, error, fetchInsight, generateInsight };
}
