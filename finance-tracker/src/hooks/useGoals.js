import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.goals)) return data.goals;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function useGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGoals = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/goal/all-goals', { params });
      const list = extractList(res.data?.data);
      setGoals(list);
      return list;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getGoal = useCallback(async (goalId) => {
    const res = await api.get(`/goal/${goalId}`);
    return res.data?.data?.goal || res.data?.data;
  }, []);

  const createGoal = useCallback(
    async (payload) => {
      const res = await api.post('/goal/create-goal', payload);
      await fetchGoals();
      return res.data;
    },
    [fetchGoals]
  );

  const updateGoal = useCallback(
    async (goalId, payload) => {
      const res = await api.patch(`/goal/update-goal/${goalId}`, payload);
      await fetchGoals();
      return res.data;
    },
    [fetchGoals]
  );

  const addFunds = useCallback(
    async (goalId, payload) => {
      const res = await api.patch(`/goal/add-funds/${goalId}`, payload);
      await fetchGoals();
      return res.data;
    },
    [fetchGoals]
  );

  const deleteGoal = useCallback(
    async (goalId) => {
      const res = await api.delete(`/goal/delete-goal/${goalId}`);
      await fetchGoals();
      return res.data;
    },
    [fetchGoals]
  );

  return { goals, loading, error, fetchGoals, getGoal, createGoal, updateGoal, addFunds, deleteGoal };
}
