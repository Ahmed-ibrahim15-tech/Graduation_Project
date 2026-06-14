import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.budgets)) return data.budgets;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function useBudgets() {
  const [budgets, setBudgets] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBudgets = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/budget/all-budgets', { params });
      const list = extractList(res.data?.data);
      setBudgets(list);
      return list;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStatistics = useCallback(async () => {
    try {
      const res = await api.get('/budget/statistics');
      const stats = res.data?.data?.statistics || res.data?.data || null;
      setStatistics(stats);
      return stats;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    }
  }, []);

  const getBudget = useCallback(async (budgetId) => {
    const res = await api.get(`/budget/${budgetId}`);
    return res.data?.data?.budget || res.data?.data;
  }, []);

  const createBudget = useCallback(
    async (payload) => {
      const res = await api.post('/budget/create-budget', payload);
      await fetchBudgets();
      return res.data;
    },
    [fetchBudgets]
  );

  const updateBudget = useCallback(
    async (budgetId, payload) => {
      const res = await api.patch(`/budget/update-budget/${budgetId}`, payload);
      await fetchBudgets();
      return res.data;
    },
    [fetchBudgets]
  );

  const deleteBudget = useCallback(
    async (budgetId) => {
      const res = await api.delete(`/budget/delete-budget/${budgetId}`);
      await fetchBudgets();
      return res.data;
    },
    [fetchBudgets]
  );

  return {
    budgets,
    statistics,
    loading,
    error,
    fetchBudgets,
    fetchStatistics,
    getBudget,
    createBudget,
    updateBudget,
    deleteBudget,
  };
}
