import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.accounts)) return data.accounts;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function useAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/account/accounts');
      const list = extractList(res.data?.data);
      setAccounts(list);
      return list;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAccount = useCallback(async (accountId) => {
    const res = await api.get(`/account/${accountId}`);
    return res.data?.data?.account || res.data?.data;
  }, []);

  const createAccount = useCallback(
    async (payload) => {
      const res = await api.post('/account/create-account', payload);
      await fetchAccounts();
      return res.data;
    },
    [fetchAccounts]
  );

  const updateAccount = useCallback(
    async (accountId, payload) => {
      const res = await api.patch(`/account/${accountId}`, payload);
      await fetchAccounts();
      return res.data;
    },
    [fetchAccounts]
  );

  const deleteAccount = useCallback(
    async (accountId) => {
      const res = await api.delete(`/account/${accountId}`);
      await fetchAccounts();
      return res.data;
    },
    [fetchAccounts]
  );

  const restoreAccount = useCallback(
    async (accountId) => {
      const res = await api.patch(`/account/${accountId}/restore`);
      await fetchAccounts();
      return res.data;
    },
    [fetchAccounts]
  );

  const getAccountTransactions = useCallback(async (accountId, params = {}) => {
    const res = await api.get(`/account/${accountId}/transaction`, { params });
    return res.data?.data;
  }, []);

  return {
    accounts,
    loading,
    error,
    fetchAccounts,
    getAccount,
    createAccount,
    updateAccount,
    deleteAccount,
    restoreAccount,
    getAccountTransactions,
  };
}
